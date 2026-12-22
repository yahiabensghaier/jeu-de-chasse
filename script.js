var basketX = 350;
var speed = 20;
$(document).on("keydown", function (e) {
if (!isRunning || isPaused || gameOver) return;
  if (e.key === "ArrowLeft") {
    basketX = basketX - speed;
  } else if (e.key === "ArrowRight") {
    basketX = basketX + speed;
  }
  var maxX = $(".zone_jeu").width() - $(".basket").width();

  if (basketX < 0) {
    basketX = 0;
  }
  if (basketX > maxX) {
    basketX = maxX;
  }
  $(".basket").css("left", basketX + "px");
});





var fallSpeed = 2;
var types = ["bon_1", "bon_2", "bon_3", "mauvais_1", "mauvais_2"];

var score = 0;
var vies = 3;
var temps = 60;
var gameOver = false;
var isRunning = false;
var isPaused = false;

var spawnTimeout;
var countdownTimer;


function spawnObject() {
  var chance = Math.random();
  var chosenType;

  if (chance < 0.05) {
    chosenType = "bonus_vie";
  } else if (chance < 0.10) {
    chosenType = "bonus_temps";
  } else {
    var randomIndex = Math.floor(Math.random() * types.length);
    chosenType = types[randomIndex];
  }


  var newObj = $('<div class="object ' + chosenType + '"></div>');
  $(".zone_jeu").append(newObj);

  var objWidth = newObj.width();
  var objHeight = newObj.height();

  var maxObjX = $(".zone_jeu").width() - objWidth;
  var gap = 10;
  var randomX = 0;
  var foundSpace = false;

  for (var attempt = 0; attempt < 15; attempt++) {
    randomX = Math.floor(Math.random() * (maxObjX + 1));
    foundSpace = true;

    $(".object")
      .not(newObj)
      .each(function () {
        var otherX = parseFloat($(this).css("left"));
        if (Math.abs(randomX - otherX) < objWidth + gap) {
          foundSpace = false;
        }
      });

    if (foundSpace) {
      break;
    }
  }

  if (!foundSpace) {
    newObj.remove();
    return;
  }

  newObj.css("left", randomX + "px");

  var objY = 0;
  var fallTimer = setInterval(function () {
    if (gameOver || newObj.parent().length === 0) {
  clearInterval(fallTimer);
  return;
}
  
  if (isPaused) return;

    objY = objY + fallSpeed;
    newObj.css("top", objY + "px");
    var objLeft = randomX;
    var objRight = randomX + objWidth;
    var objTop = objY;
    var objBottom = objY + objHeight;

    var basketPos = $(".basket").position();
    var rimHeight = 15;
    var sidePadding = 5;

    var basketLeft = basketPos.left + sidePadding;
    var basketRight = basketPos.left + $(".basket").width() - sidePadding;
    var basketTop = basketPos.top;
    var basketBottom = basketTop + rimHeight;

    if (
      objRight > basketLeft &&
      objLeft < basketRight &&
      objBottom > basketTop &&
      objTop < basketBottom
    ) {
      clearInterval(fallTimer);
      newObj.remove();

      if (chosenType.startsWith("bon_")) {
        score = score + 1;
        $(".score").text(score);
      } else if (chosenType === "bonus_vie") {
        if (vies < 5) {
          vies = vies + 1;
          $(".vies").text(vies);
        }
      } else if (chosenType === "bonus_temps") {
        temps = temps + 5;
        $(".temps").text(temps);
      } else {
        vies = vies - 1;
        $(".vies").text(vies);
        if (vies <= 0) {
        vies = 0;
        $(".vies").text(vies);
        endGame("Perdu ! Plus de vies. Score : " + score);
      }
      }
      
      return;
    }


    if (objY > $(".zone_jeu").height()) {
      clearInterval(fallTimer);
      newObj.remove();
    }
  }, 20);
}


function endGame(message) {
  if (gameOver) return;
  gameOver = true;

  clearInterval(countdownTimer);
  clearTimeout(spawnTimeout);

  $(".zone_jeu").append('<div class="game_over">' + message + '</div>');
}

function scheduleNextSpawn() {
  if (gameOver) return;

  var minDelay = 400;
  var maxDelay = 1400;
  var randomDelay =
    Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;

  spawnTimeout = setTimeout(function () {
    if (!document.hidden && !gameOver && !isPaused) {
      spawnObject();
    }
    scheduleNextSpawn();
  }, randomDelay);
}



$(".btn_jouer").on("click", function () {
  if (isRunning || gameOver) return;
  isRunning = true;

  spawnObject();
  scheduleNextSpawn();

  countdownTimer = setInterval(function () {
    if (document.hidden || isPaused || gameOver) return;

    temps = temps - 1;
    $(".temps").text(temps);

    if (temps <= 0) {
      temps = 0;
      $(".temps").text(temps);
      endGame("Temps écoulé ! Score : " + score);
    }
  }, 1000);
});



$(".btn_pause").on("click", function () {
  if (!isRunning || gameOver) return;

  isPaused = !isPaused;

  if (isPaused) {
    clearTimeout(spawnTimeout);
    $(".btn_pause").text("Reprendre");
  } else {
    $(".btn_pause").text("pause");
    scheduleNextSpawn();
  }
});



$(".btn_recommencer").on("click", function () {
  if (!isRunning && !gameOver) return;

  clearInterval(countdownTimer);
  clearTimeout(spawnTimeout);

  gameOver = false;
  isPaused = false;
  isRunning = true;

  score = 0;
  vies = 3;
  temps = 60;
  basketX = 350;

  $(".score").text(score);
  $(".vies").text(vies);
  $(".temps").text(temps);
  $(".basket").css("left", basketX + "px");

  $(".object").remove();
  $(".game_over").remove();
  $(".btn_pause").text("pause");

  spawnObject();
  scheduleNextSpawn();

  countdownTimer = setInterval(function () {
    if (document.hidden || isPaused || gameOver) return;

    temps = temps - 1;
    $(".temps").text(temps);

    if (temps <= 0) {
      temps = 0;
      $(".temps").text(temps);
      endGame("Temps écoulé ! Score : " + score);
    }
  }, 1000);
});
$(".btn_quitter").on("click", function () {
  clearInterval(countdownTimer);
  clearTimeout(spawnTimeout);

  gameOver = false;
  isPaused = false;
  isRunning = false;

  score = 0;
  vies = 3;
  temps = 60;
  basketX = 350;

  $(".score").text(score);
  $(".vies").text(vies);
  $(".temps").text(temps);
  $(".basket").css("left", basketX + "px");

  $(".object").remove();
  $(".game_over").remove();
  $(".btn_pause").text("pause");
});





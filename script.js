var basketX = 350;
var speed = 20;

$(document).on("keydown", function (e) {
  if (!isRunning || isPaused || gameOver) return;
  if (e.key.startsWith("Arrow")) e.preventDefault();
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

// Réglages : vitesse de chute, part de virus, délai entre deux objets (ms)
var niveaux = {
  facile:    { nom: "Facile",    vitesse: 2,   virus: 0.25, delaiMin: 700, delaiMax: 1400 },
  moyen:     { nom: "Moyen",     vitesse: 3.5, virus: 0.40, delaiMin: 500, delaiMax: 1100 },
  difficile: { nom: "Difficile", vitesse: 5,   virus: 0.55, delaiMin: 300, delaiMax: 750 }
};
var niveau = niveaux.facile;
var fallSpeed = niveau.vitesse;
var bons = ["bon_1", "bon_2", "bon_3"];
var mauvais = ["mauvais_1", "mauvais_2"];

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
    var liste = Math.random() < niveau.virus ? mauvais : bons;
    chosenType = liste[Math.floor(Math.random() * liste.length)];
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
    var objCentre = randomX + objWidth / 2;
    var objBas = objY + objHeight;

    var basketPos = $(".basket").position();
    var marge = -5;
    var ouvertureGauche = basketPos.left + marge;
    var ouvertureDroite = basketPos.left + $(".basket").width() - marge;
    var ouvertureHaut = basketPos.top + 20;
    var ouvertureBas = ouvertureHaut + 20;

    if (
      objCentre > ouvertureGauche &&
      objCentre < ouvertureDroite &&
      objBas >= ouvertureHaut &&
      objBas <= ouvertureBas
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

  var minDelay = niveau.delaiMin;
  var maxDelay = niveau.delaiMax;
  var randomDelay =
    Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;

  spawnTimeout = setTimeout(function () {
    if (!document.hidden && !gameOver && !isPaused) {
      spawnObject();
    }
    scheduleNextSpawn();
  }, randomDelay);
}

function reinitialiser() {
  clearInterval(countdownTimer);
  clearTimeout(spawnTimeout);

  gameOver = false;
  isPaused = false;
  isRunning = false;
  score = 0;
  vies = 3;
  temps = 60;

  $(".score").text(score);
  $(".vies").text(vies);
  $(".temps").text(temps);
  $(".object, .game_over").remove();
  $(".btn_pause").text("Pause");
}

function demarrer() {
  reinitialiser();
  isRunning = true;
  basketX = ($(".zone_jeu").width() - $(".basket").width()) / 2;
  $(".basket").css("left", basketX + "px");

  spawnObject();
  scheduleNextSpawn();

  countdownTimer = setInterval(function () {
    if (document.hidden || isPaused || gameOver) return;

    temps = temps - 1;
    $(".temps").text(temps);

    if (temps <= 0) {
      endGame("Temps écoulé ! Score : " + score);
    }
  }, 1000);
}

function afficherEcran(nom) {
  $(".ecran_menu, .ecran_niveaux, .ecran_info").prop("hidden", true);
  $("." + nom).prop("hidden", false);
}

$(".btn_jouer_menu").on("click", function () {
  afficherEcran("ecran_niveaux");
});

$(".btn_info").on("click", function () {
  afficherEcran("ecran_info");
});

$(".btn_retour").on("click", function () {
  afficherEcran("ecran_menu");
});

$(".btn_niveau").on("click", function () {
  var cle = $(this).data("niveau");
  if (!niveaux[cle]) return;
  niveau = niveaux[cle];
  fallSpeed = niveau.vitesse;
  $(".niveau").text(niveau.nom);
  $(".accueil").hide();
  $(".jeu").prop("hidden", false);
  this.blur();
  demarrer();
});

$(".btn_pause").on("click", function () {
  if (!isRunning || gameOver) return;

  isPaused = !isPaused;
  this.blur();

  if (isPaused) {
    clearTimeout(spawnTimeout);
    $(this).text("Reprendre");
  } else {
    $(this).text("Pause");
    scheduleNextSpawn();
  }
});

$(".btn_recommencer").on("click", function () {
  this.blur();
  demarrer();
});

$(".btn_quitter").on("click", function () {
  reinitialiser();
  $(".jeu").prop("hidden", true);
  afficherEcran("ecran_menu");
  $(".accueil").show();
});

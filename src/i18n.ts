export type Language = 'fr' | 'en' | 'de' | 'es';

const STORAGE_LANG_KEY = 'bounce_language';

export function detectInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'fr' || saved === 'en' || saved === 'de' || saved === 'es') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }

  if (typeof navigator !== 'undefined') {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const raw of candidates) {
      if (!raw) continue;
      const code = raw.toLowerCase();
      if (code.startsWith('fr')) return 'fr';
      if (code.startsWith('de')) return 'de';
      if (code.startsWith('es')) return 'es';
      if (code.startsWith('en')) return 'en';
    }
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export const NUMBER_LOCALES: Record<Language, string> = {
  fr: 'fr-FR',
  en: 'en-US',
  de: 'de-DE',
  es: 'es-ES',
};

export const PAGE_TITLES: Record<Language, string> = {
  fr: 'Bounce — Le Classique Nokia',
  en: 'Bounce — Classic Nokia Game',
  de: 'Bounce — Der Nokia-Klassiker',
  es: 'Bounce — El Clásico de Nokia',
};

export interface Translations {
  tagline: string;
  play: string;
  bestScore: string;
  controlsHint: string;
  soundOn: string;
  soundOff: string;
  pauseTitle: string;
  resume: string;
  restartLevel: string;
  mainMenu: string;
  levelLabel: string;
  levelShort: string;
  scoreLabel: string;
  livesLeft: string;
  ringsCollected: string;
  levelCompleteTitle: string;
  nextLevel: string;
  replayLevel: string;
  gameOverTitle: string;
  gameOverDesc: string;
  retryLevel: string;
  victoryTitle: string;
  victoryDesc: string;
  playAgain: string;
  totalScore: string;
  record: string;
  ariaMute: string;
  ariaUnmute: string;
  ariaShowTouch: string;
  ariaHideTouch: string;
  ariaRestart: string;
  ariaPause: string;
  ariaLeft: string;
  ariaRight: string;
  ariaJump: string;
  levels: Record<number, { name: string; subtitle: string }>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    tagline:
      'Traversez les anneaux dorés, évitez les pointes et ouvrez la porte de sortie sur ordinateur, tablette ou mobile.',
    play: 'Jouer',
    bestScore: 'Meilleur score',
    controlsHint: 'Flèches / ZQSD Déplacer · Espace Sauter · Échap Pause · Tactile auto',
    soundOn: 'Son activé',
    soundOff: 'Son coupé',
    pauseTitle: 'Pause',
    resume: 'Reprendre',
    restartLevel: 'Recommencer le niveau',
    mainMenu: 'Menu principal',
    levelLabel: 'Niveau',
    levelShort: 'Niv.',
    scoreLabel: 'Score',
    livesLeft: 'Vies restantes',
    ringsCollected: 'Anneaux collectés',
    levelCompleteTitle: 'Niveau terminé !',
    nextLevel: 'Niveau suivant',
    replayLevel: 'Rejouer ce niveau',
    gameOverTitle: 'Partie terminée',
    gameOverDesc: 'Vous n’avez plus de vies sur le niveau',
    retryLevel: 'Réessayer le niveau',
    victoryTitle: 'Victoire !',
    victoryDesc: 'Vous avez terminé toute l’aventure Bounce.',
    playAgain: 'Rejouer depuis le début',
    totalScore: 'Score final',
    record: 'Record',
    ariaMute: 'Couper le son',
    ariaUnmute: 'Activer le son',
    ariaShowTouch: 'Afficher les boutons tactiles',
    ariaHideTouch: 'Masquer les boutons tactiles',
    ariaRestart: 'Recommencer le niveau (R)',
    ariaPause: 'Pause (Échap)',
    ariaLeft: 'Aller à gauche',
    ariaRight: 'Aller à droite',
    ariaJump: 'Sauter',
    levels: {
      1: {
        name: 'Premiers Rebonds',
        subtitle: 'Collectez tous les anneaux dorés pour ouvrir la porte de sortie.',
      },
      2: {
        name: 'Pentes et Ressorts',
        subtitle: 'Utilisez les rampes inclinées et les coussins bleus pour prendre de la hauteur.',
      },
      3: {
        name: "L'Épreuve de l'Eau",
        subtitle: 'Gonflez la balle pour flotter sur l’eau, puis dégonflez pour passer les tunnels.',
      },
      4: {
        name: 'Les Araignées',
        subtitle: 'Observez le rythme des araignées mécaniques avant de sauter.',
      },
      5: {
        name: 'Labyrinthe Hydraulique',
        subtitle: 'Plongez en petite balle ou remontez le puits d’eau en grosse balle.',
      },
      6: {
        name: 'La Tour aux Ressorts',
        subtitle: 'Grimpez la tour verticale en enchaînant les ressorts et les corniches.',
      },
      7: {
        name: 'Chute Libre',
        subtitle: 'Plongez avec précision dans les puits verticaux sans toucher les pointes.',
      },
      8: {
        name: 'Le Sanctuaire Final',
        subtitle: 'Maîtrisez rampes, flottaison, ressorts et araignées pour triompher.',
      },
    },
  },
  en: {
    tagline:
      'Thread the golden rings, dodge spikes, and unlock the exit gate across desktop, tablet, and mobile.',
    play: 'Play',
    bestScore: 'Best score',
    controlsHint: 'Arrows / WASD Move · Space Jump · Esc Pause · Auto touch controls',
    soundOn: 'Sound on',
    soundOff: 'Muted',
    pauseTitle: 'Paused',
    resume: 'Resume',
    restartLevel: 'Restart level',
    mainMenu: 'Main menu',
    levelLabel: 'Level',
    levelShort: 'Lvl',
    scoreLabel: 'Score',
    livesLeft: 'Lives left',
    ringsCollected: 'Rings collected',
    levelCompleteTitle: 'Level cleared!',
    nextLevel: 'Next level',
    replayLevel: 'Replay level',
    gameOverTitle: 'Game over',
    gameOverDesc: 'You ran out of lives on level',
    retryLevel: 'Retry level',
    victoryTitle: 'Victory!',
    victoryDesc: 'You conquered the entire Bounce adventure.',
    playAgain: 'Play again from start',
    totalScore: 'Final score',
    record: 'Best',
    ariaMute: 'Mute sound',
    ariaUnmute: 'Unmute sound',
    ariaShowTouch: 'Show touch controls',
    ariaHideTouch: 'Hide touch controls',
    ariaRestart: 'Restart level (R)',
    ariaPause: 'Pause (Esc)',
    ariaLeft: 'Move left',
    ariaRight: 'Move right',
    ariaJump: 'Jump',
    levels: {
      1: {
        name: 'First Bounces',
        subtitle: 'Collect all golden rings to unlock the exit gate.',
      },
      2: {
        name: 'Slopes & Springs',
        subtitle: 'Ride angled brick ramps and blue bounce pads to reach high ledges.',
      },
      3: {
        name: 'Water Trial',
        subtitle: 'Inflate to float across deep water, then deflate to slip through tunnels.',
      },
      4: {
        name: 'Mechanical Spiders',
        subtitle: 'Time your leaps past patrolling spike spiders.',
      },
      5: {
        name: 'Sunken Labyrinth',
        subtitle: 'Dive small to grab underwater rings, or inflate to rise up the water shaft.',
      },
      6: {
        name: 'Spring Tower',
        subtitle: 'Chain bounce pads and ledges to climb the vertical shaft.',
      },
      7: {
        name: 'Freefall Shafts',
        subtitle: 'Drop cleanly through vertical chutes while dodging wall spikes.',
      },
      8: {
        name: 'The Final Sanctum',
        subtitle: 'Combine ramps, buoyancy, springs, and precision timing to win.',
      },
    },
  },
  de: {
    tagline:
      'Sammle die goldenen Ringe, weiche Stacheln aus und öffne das Ausgangstor auf Desktop, Tablet oder Smartphone.',
    play: 'Spielen',
    bestScore: 'Highscore',
    controlsHint: 'Pfeile / WASD Bewegen · Leertaste Springen · Esc Pause · Auto-Touch',
    soundOn: 'Ton an',
    soundOff: 'Ton aus',
    pauseTitle: 'Pause',
    resume: 'Fortsetzen',
    restartLevel: 'Level neu starten',
    mainMenu: 'Hauptmenü',
    levelLabel: 'Level',
    levelShort: 'Lvl',
    scoreLabel: 'Punkte',
    livesLeft: 'Verbleibende Leben',
    ringsCollected: 'Gesammelte Ringe',
    levelCompleteTitle: 'Level geschafft!',
    nextLevel: 'Nächstes Level',
    replayLevel: 'Level wiederholen',
    gameOverTitle: 'Spiel vorbei',
    gameOverDesc: 'Du hast keine Leben mehr in Level',
    retryLevel: 'Erneut versuchen',
    victoryTitle: 'Sieg!',
    victoryDesc: 'Du hast das gesamte Bounce-Abenteuer gemeistert.',
    playAgain: 'Von vorne spielen',
    totalScore: 'Endergebnis',
    record: 'Rekord',
    ariaMute: 'Ton ausschalten',
    ariaUnmute: 'Ton einschalten',
    ariaShowTouch: 'Touch-Steuerung anzeigen',
    ariaHideTouch: 'Touch-Steuerung ausblenden',
    ariaRestart: 'Level neu starten (R)',
    ariaPause: 'Pause (Esc)',
    ariaLeft: 'Nach links',
    ariaRight: 'Nach rechts',
    ariaJump: 'Springen',
    levels: {
      1: {
        name: 'Erste Sprünge',
        subtitle: 'Sammle alle goldenen Ringe, um das Ausgangstor zu öffnen.',
      },
      2: {
        name: 'Rampen & Federn',
        subtitle: 'Nutze schräge Steinrampen und blaue Sprungkissen für hohe Vorsprünge.',
      },
      3: {
        name: 'Wasserprobe',
        subtitle: 'Aufpumpen zum Schwimmen auf dem Wasser, Luft ablassen für enge Tunnel.',
      },
      4: {
        name: 'Mechanische Spinnen',
        subtitle: 'Beobachte den Rhythmus der Stachelspinnen vor dem Absprung.',
      },
      5: {
        name: 'Versunkenes Labyrinth',
        subtitle: 'Tauche klein hinab oder steige aufgepumpt den Wasserschacht empor.',
      },
      6: {
        name: 'Der Federturm',
        subtitle: 'Kombiniere Sprungkissen und Simse, um den Schacht zu erklimmen.',
      },
      7: {
        name: 'Freier Fall',
        subtitle: 'Falle präzise durch die Schächte und weiche den Wandstacheln aus.',
      },
      8: {
        name: 'Das Finale Heiligtum',
        subtitle: 'Meistere Rampen, Auftrieb, Federn und Spinnen bis zum Ziel.',
      },
    },
  },
  es: {
    tagline:
      'Atraviesa los aros dorados, esquiva los pinchos y abre la puerta de salida en ordenador, tableta o móvil.',
    play: 'Jugar',
    bestScore: 'Mejor puntuación',
    controlsHint: 'Flechas / WASD Mover · Espacio Saltar · Esc Pausa · Táctil automático',
    soundOn: 'Sonido activado',
    soundOff: 'Silencio',
    pauseTitle: 'Pausa',
    resume: 'Continuar',
    restartLevel: 'Reiniciar nivel',
    mainMenu: 'Menú principal',
    levelLabel: 'Nivel',
    levelShort: 'Niv.',
    scoreLabel: 'Puntos',
    livesLeft: 'Vidas restantes',
    ringsCollected: 'Aros recogidos',
    levelCompleteTitle: '¡Nivel completado!',
    nextLevel: 'Siguiente nivel',
    replayLevel: 'Repetir nivel',
    gameOverTitle: 'Fin de la partida',
    gameOverDesc: 'Te quedaste sin vidas en el nivel',
    retryLevel: 'Reintentar nivel',
    victoryTitle: '¡Victoria!',
    victoryDesc: 'Has completado toda la aventura de Bounce.',
    playAgain: 'Jugar desde el principio',
    totalScore: 'Puntuación final',
    record: 'Récord',
    ariaMute: 'Silenciar sonido',
    ariaUnmute: 'Activar sonido',
    ariaShowTouch: 'Mostrar controles táctiles',
    ariaHideTouch: 'Ocultar controles táctiles',
    ariaRestart: 'Reiniciar nivel (R)',
    ariaPause: 'Pausa (Esc)',
    ariaLeft: 'Mover a la izquierda',
    ariaRight: 'Mover a la derecha',
    ariaJump: 'Saltar',
    levels: {
      1: {
        name: 'Primeros Rebotes',
        subtitle: 'Recoge todos los aros dorados para abrir la puerta de salida.',
      },
      2: {
        name: 'Rampas y Resortes',
        subtitle: 'Aprovecha las rampas inclinadas y los cojines azules para subir más alto.',
      },
      3: {
        name: 'La Prueba del Agua',
        subtitle: 'Ínflate para flotar sobre el agua y desínflate para cruzar túneles estrechos.',
      },
      4: {
        name: 'Las Arañas',
        subtitle: 'Calcula el ritmo de las arañas mecánicas antes de saltar.',
      },
      5: {
        name: 'Laberinto Sumergido',
        subtitle: 'Bucea en tamaño normal o sube flotando por el pozo de agua.',
      },
      6: {
        name: 'La Torre de Resortes',
        subtitle: 'Encadena saltos y plataformas para escalar la torre vertical.',
      },
      7: {
        name: 'Caída Libre',
        subtitle: 'Desciende con precisión por los pozos esquivando los pinchos.',
      },
      8: {
        name: 'El Santuario Final',
        subtitle: 'Combina rampas, flotación, resortes y reflejos para ganar.',
      },
    },
  },
};

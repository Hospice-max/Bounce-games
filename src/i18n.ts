export type Language = 'fr' | 'en';

const STORAGE_LANG_KEY = 'bounce_language';

export function detectInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'fr' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }

  if (typeof navigator !== 'undefined') {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const lang of candidates) {
      if (lang && lang.toLowerCase().startsWith('fr')) {
        return 'fr';
      }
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
};

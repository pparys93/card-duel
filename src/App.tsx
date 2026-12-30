import { useEffect, useEffectEvent, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { gameReducer, canDrawCard, allPlayerSlotsFull, type GameAction } from "./game/reducer";
import {
  explainMissingCard,
  explainRejection,
  formatRejection,
  getRejectionTarget,
  type Rejection,
} from "./game/rejection";
import type { MissingCardCommand } from "./game/shortcuts";
import { getShortcutConfirmation } from "./game/confirmations";
import { formatNewGame } from "./game/events";
import { createInitialState } from "./game/initialState";
import { DRAW_COST } from "./game/constants";
import { useSoundEffects } from "./hooks/useSoundEffects";
import { useGameLog } from "./hooks/useGameLog";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useInputMode } from "./hooks/useInputMode";
import {
  playSound,
  isSoundMuted,
  toggleSoundMuted,
  subscribeToSoundMuted,
} from "./utils/sounds";
import { announce, announceAfterFocus } from "./utils/announcer";
import { requestShake } from "./utils/shakeRequests";
import { isScreenGuardActive } from "./utils/screenGuard";
import {
  isShortcutsEnabled,
  setShortcutsEnabled,
  subscribeToShortcutsEnabled,
} from "./utils/shortcutsPreference";
import RulesOverlay from "./components/RulesOverlay/RulesOverlay";
import ScreenGuard from "./components/ScreenGuard/ScreenGuard";
import GameOverOverlay from "./components/GameOverOverlay/GameOverOverlay";
import PlayerPanel from "./components/PlayerPanel/PlayerPanel";
import Board from "./components/Board/Board";
import GameControls from "./components/GameControls/GameControls";
import Hand from "./components/Hand/Hand";
import ShortcutsToggle from "./components/ShortcutsToggle/ShortcutsToggle";
import Announcer from "./components/Announcer/Announcer";
import FeedbackMessage, {
  type FeedbackMessageData,
} from "./components/FeedbackMessage/FeedbackMessage";
import styles from "./App.module.css";

const RULES_SEEN_KEY = "cardDuelRulesSeen";

// sessionStorage throws when the browser blocks site data
function hasSeenRules(): boolean {
  try {
    return sessionStorage.getItem(RULES_SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

function markRulesSeen(): void {
  try {
    sessionStorage.setItem(RULES_SEEN_KEY, "true");
  } catch {
    // rules show again next load
  }
}

function App() {
  const [rulesVisible, setRulesVisible] = useState(() => !hasSeenRules());
  const [feedback, setFeedback] = useState<FeedbackMessageData | null>(null);
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const overlayOpen = rulesVisible || state.gameEnded;
  const shortcutsEnabled = useSyncExternalStore(subscribeToShortcutsEnabled, isShortcutsEnabled);

  // silent while the screen guard covers the board, like the game log and the sounds;
  // keyboard focus still reaches the cards under it, so rejected actions can come from there
  const say = (text: string) => {
    if (!isScreenGuardActive()) announce(text);
  };

  const reportRejection = (rejection: Rejection) => {
    if (isScreenGuardActive()) return;
    const text = formatRejection(rejection);
    announce(text);
    setFeedback((current) => ({ id: (current?.id ?? 0) + 1, text }));
    playSound("actionRejected");
  };

  // the one door for the player's actions; says why one is turned down, then sends it anyway so
  // the reducer alone decides; a mismatch can cost a wrong message but never block a legal move
  const dispatchPlayer = (action: GameAction) => {
    const rejection = explainRejection(state, action);
    if (rejection) reportRejection(rejection);
    dispatch(action);
    return rejection;
  };

  const dispatchShortcut = (command: GameAction | MissingCardCommand) => {
    // a number key with no card behind it has no action for the reducer, but the player still hears why
    if (command.type === "NO_CARD_AT_POSITION") {
      reportRejection(explainMissingCard(state));
      return;
    }
    if (dispatchPlayer(command) !== null) {
      // nobody clicked anything, so the element the action was meant for is asked to shake
      const target = getRejectionTarget(command);
      if (target !== null) requestShake(target);
      return;
    }
    const confirmation = getShortcutConfirmation(command, state);
    if (confirmation) say(confirmation);
  };

  // a closing overlay takes its focused button with it and NVDA then reads the whole page; focusing the
  // title avoids that. Keep above useGameLog: focus first, then the new-game sentence
  const titleRef = useRef<HTMLHeadingElement>(null);
  const overlayWasOpenRef = useRef(overlayOpen);
  useEffect(() => {
    if (overlayWasOpenRef.current && !overlayOpen) titleRef.current?.focus({ preventScroll: true });
    overlayWasOpenRef.current = overlayOpen;
  }, [overlayOpen]);

  // the first game is announced when the rules close (restarts are announced in useGameLog)
  const announceFirstGame = useEffectEvent(() => {
    if (!isScreenGuardActive()) announceAfterFocus(formatNewGame(state.player.mana));
  });
  const rulesWereVisibleRef = useRef(rulesVisible);
  useEffect(() => {
    if (rulesWereVisibleRef.current && !rulesVisible) announceFirstGame();
    rulesWereVisibleRef.current = rulesVisible;
  }, [rulesVisible]);

  useSoundEffects(state);
  useGameLog(state);
  // inert doesn't block a document listener, so pause the shortcuts while an overlay covers the board
  useKeyboardShortcuts(state, dispatchShortcut, !overlayOpen && shortcutsEnabled);
  useInputMode();

  const soundMuted = useSyncExternalStore(subscribeToSoundMuted, isSoundMuted);

  useEffect(() => {
    if (state.turn !== "enemy") return;

    let endTimeoutId: number;
    const playTimeoutId = window.setTimeout(() => {
      dispatch({ type: "PLAY_ENEMY_TURN" });
      endTimeoutId = window.setTimeout(() => {
        dispatch({ type: "END_ENEMY_TURN" });
      }, 1500);
    }, 0);

    return () => {
      clearTimeout(playTimeoutId);
      clearTimeout(endTimeoutId);
    };
  }, [state.turn]);

  const handleBeginDuel = () => {
    // rulesVisible lives outside the reducer, so useSoundEffects can't observe this
    // transition - the click sound is played directly from the handler instead
    playSound("buttonClick");
    setRulesVisible(false);
    markRulesSeen();
  };

  const outcome =
    state.winner === "player" ? "victory" : state.winner === "enemy" ? "defeat" : null;

  return (
    <>
      <RulesOverlay visible={rulesVisible} onBeginDuel={handleBeginDuel} />
      <ScreenGuard />
      <Announcer />
      <GameOverOverlay
        visible={state.gameEnded}
        outcome={outcome}
        onPlayAgain={() => dispatch({ type: "RESTART_GAME" })}
      />

      <main className={styles.game} inert={overlayOpen}>
        <h1 ref={titleRef} tabIndex={-1} className={styles.visuallyHidden}>
          Card Duel
        </h1>

        <ShortcutsToggle
          enabled={shortcutsEnabled}
          onToggle={() => setShortcutsEnabled(!shortcutsEnabled)}
        />

        <PlayerPanel
          key={`enemy-${state.gameId}`}
          variant="enemy"
          name="Enemy"
          hp={state.enemy.hp}
          mana={state.enemy.mana}
          cardCount={5}
          isActiveTurn={state.turn === "enemy"}
        />

        <Board variant="enemy" slots={state.enemyBoard} />
        <FeedbackMessage message={feedback} />

        <GameControls
          drawCost={DRAW_COST}
          canDraw={canDrawCard(state)}
          canEndTurn={state.turn === "player"}
          soundMuted={soundMuted}
          shortcutsEnabled={shortcutsEnabled}
          onDrawCard={() => dispatchPlayer({ type: "DRAW_CARD" }) === null}
          onEndTurn={() => dispatchPlayer({ type: "END_PLAYER_TURN" }) === null}
          onToggleSound={toggleSoundMuted}
        />

        <Board
          variant="player"
          slots={state.playerBoard}
          highlightEmptySlots={state.selectedInstanceId !== null}
          onPlaceCard={(slotIndex) => {
            // with nothing selected, pressing a played card asks for nothing, so there is nothing to answer
            if (state.selectedInstanceId === null && state.playerBoard[slotIndex] !== undefined) return undefined;
            return dispatchPlayer({ type: "PLACE_CARD", slotIndex }) === null;
          }}
        />

        <Hand
          cards={state.hand}
          selectedInstanceId={state.selectedInstanceId}
          playerMana={state.player.mana}
          canPlace={state.turn === "player" && !allPlayerSlotsFull(state)}
          shortcutsEnabled={shortcutsEnabled}
          onSelectCard={(instanceId) => dispatchPlayer({ type: "SELECT_CARD", instanceId }) === null}
          onDropCard={(slotIndex) => dispatchPlayer({ type: "PLACE_CARD", slotIndex })}
          onDropMissed={() => reportRejection({ reason: "drop-missed" })}
        />

        <PlayerPanel
          key={`player-${state.gameId}`}
          variant="player"
          name="Player"
          hp={state.player.hp}
          mana={state.player.mana}
          isActiveTurn={state.turn === "player"}
        />
      </main>
    </>
  );
}

export default App;

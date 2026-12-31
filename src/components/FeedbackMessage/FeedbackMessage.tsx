import styles from "./FeedbackMessage.module.css";

export interface FeedbackMessageData {
  id: number;
  text: string;
}

interface FeedbackMessageProps {
  message: FeedbackMessageData | null;
}

// a brief on-screen echo of the sentence the game log announces; hidden from assistive
// technologies because the log already says it
function FeedbackMessage({ message }: FeedbackMessageProps) {
  if (message === null) return null;

  // the id as key: a repeated sentence remounts the element, which restarts the fade
  return (
    <p key={message.id} className={styles.message} aria-hidden="true">
      {message.text}
    </p>
  );
}

export default FeedbackMessage;

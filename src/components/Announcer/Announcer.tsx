import { useSyncExternalStore } from "react";
import { getAnnouncements, subscribeToAnnouncements } from "../../utils/announcer";
import styles from "./Announcer.module.css";

// the one live region for everything the game says to assistive technologies;
// mounted for the whole session (a live region has to exist before its content changes)
// and rendered outside <main>, which is inert while an overlay is open
function Announcer() {
  const announcements = useSyncExternalStore(subscribeToAnnouncements, getAnnouncements);

  // unnamed on purpose: NVDA read the name out after every announcement
  return (
    <div className={styles.log} role="log">
      {announcements.map((announcement) => (
        <p key={announcement.id}>{announcement.text}</p>
      ))}
    </div>
  );
}

export default Announcer;

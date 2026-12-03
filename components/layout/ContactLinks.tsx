import { arcContact } from "@/lib/constants/contact";

export function ContactLinks() {
  return (
    <ul className="contact-links" role="list">
      <li><a href={`mailto:${arcContact.email}`}><span>{arcContact.email}</span></a></li>
      <li>
        <a href={arcContact.instagram} target="_blank" rel="noopener noreferrer"
          aria-label={`Instagram ${arcContact.instagramHandle} (opens in a new tab)`}>
          <svg aria-hidden="true" focusable="false" width="19" height="19" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.4" cy="6.7" r="1" fill="currentColor" stroke="none" />
          </svg>
          <span>{arcContact.instagramHandle}</span>
        </a>
      </li>
    </ul>
  );
}

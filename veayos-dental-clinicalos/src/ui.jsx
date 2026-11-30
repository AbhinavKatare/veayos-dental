export const Logo = () => (
  <svg width="34" height="30" viewBox="0 0 34 30" aria-hidden="true">
    <defs><linearGradient id="lg" x1="0" x2="1"><stop offset="0" stopColor="#1565C0"/><stop offset="1" stopColor="#1FA79B"/></linearGradient></defs>
    <path d="M1 3h9l7 14 7-14h9L21 27h-8z" fill="url(#lg)"/><path d="M11 14l3-1 3 7 3-9 3 5" stroke="#fff" strokeWidth="1.6" fill="none"/>
  </svg>
);
export const Field = ({ l, children, w }) => (<div className={w ? "w" : ""}><label>{l}</label>{children}</div>);

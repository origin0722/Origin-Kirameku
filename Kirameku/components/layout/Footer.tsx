export default function Footer() {
  return (
    <footer
      className="w-full py-6 mt-12 text-center text-sm"
      style={{
        color: "var(--text-muted, #888)",
        borderTop: "1px solid var(--card-border, rgba(255,255,255,0.08))",
      }}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        {/* 版权 */}
        <span>
          Copyright &copy; 2026 橘子
        </span>

        <span className="opacity-50">|</span>

        {/* 技术栈友情链接 */}
        <a
          href="https://nextjs.org"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--accent)" }}
        >
          Next.js
        </a>
        <span className="opacity-50">·</span>
        <a
          href="https://react.dev"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--accent)" }}
        >
          React
        </a>
        <span className="opacity-50">·</span>
        <a
          href="https://tailwindcss.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--accent)" }}
        >
          Tailwind CSS
        </a>
        <span className="opacity-50">·</span>
        <a
          href="https://fastapi.tiangolo.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--accent)" }}
        >
          FastAPI
        </a>
        <span className="opacity-50">·</span>
        <a
          href="https://www.postgresql.org"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--accent)" }}
        >
          PostgreSQL
        </a>
      </div>
    </footer>
  );
}

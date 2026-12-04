import Link from "next/link";

export default function Labs() {
  const serverUrl = process.env.NEXT_PUBLIC_HTTP_SERVER;
  return (
    <div id="wd-labs">
      <h2>Labs</h2>

      <p>Siddhi Ramchandra Kore</p>

      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1</Link>
        </li>

        <li>
          <Link href="/labs/lab2">Lab 2</Link>
        </li>

        <li>
          <Link href="/labs/lab3">Lab 3</Link>
        </li>

        <li>
          <Link href="/labs/lab4">
            Lab 4
          </Link>
        </li>

        <li>
          <Link href="/labs/lab5">
            Lab 5
          </Link>
        </li>

        <li><Link href="/labs/lab6">Lab 6</Link></li>

        <li>
          <a href="https://github.com/SidK2301/webdev-client" id="wd-github" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </li>

        <li>
          <a href="https://github.com/SidK2301/webdev-server">Server GitHub</a>
        </li>

        {serverUrl?.startsWith("https://") && (
          <li><a href={serverUrl}>Deployed Express Server</a></li>
        )}

        <li>
          <a href="/dashboard">
            Kambaz
          </a>
        </li>
      </ul>
    </div>
  );
}

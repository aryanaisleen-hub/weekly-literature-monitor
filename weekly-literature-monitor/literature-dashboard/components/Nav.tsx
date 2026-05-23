import Link from "next/link";
import { BookOpen, FileText, Home, PenLine } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/literature", label: "Literature", icon: BookOpen },
  { href: "/weekly", label: "Weekly", icon: FileText },
  { href: "/writing", label: "Writing", icon: PenLine }
];

export function Nav() {
  return (
    <nav className="nav">
      <div className="brand">Literature Dashboard</div>
      <div className="navLinks">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="navLink">
            <Icon size={16} />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

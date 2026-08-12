import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Contrast } from "lucide-react";

import {
    LayoutDashboard,
    FileText,
    LogOut,
    Settings,
    User,
    Sun,
    Moon,
    ShieldCheck,
    Briefcase,
    Sparkles,
    Mic
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
// PKCE utils kept for legacy OpenRouter OAuth callback compatibility
import { generateRandomString, generateCodeChallenge } from "../utils/pkce";
import {
    Sidebar,
    SidebarBody,
    SidebarLink,
    SidebarDivider,
} from "./ui/Sidebar";
import { useSidebar } from "../hooks/useSidebar";
import { cn } from "../lib/utils";

// Core demo navigation — only the six core features + profile/settings.
// Complicated features (portfolio deploy, LinkedIn, GitHub, job alerts,
// payments, admin, premium themes, community, fellowship) are hidden for
// the college project demo.
const navLinks = [
    {
        label: "Resume Analyzer",
        href: "/upload",
        icon: <FileText className="w-5 h-5 shrink-0" />,
    },
    {
        label: "Resume Suggestions",
        href: "/hub/resume",
        icon: <Sparkles className="w-5 h-5 shrink-0" />,
    },
    {
        label: "Job Matcher",
        href: "/skill-gap",
        icon: <Briefcase className="w-5 h-5 shrink-0" />,
    },
    {
        label: "Mock Interview",
        href: "/mock-interview/practice",
        icon: <Mic className="w-5 h-5 shrink-0" />,
    },
    {
        label: "Profile",
        href: "/profile",
        icon: <User className="w-5 h-5 shrink-0" />,
    },
    {
        label: "Settings",
        href: "/settings",
        icon: <Settings className="w-5 h-5 shrink-0" />,
    }
];



function Logo() {
    const { open, animate } = useSidebar();

    return (
        <div className={cn(
            "flex items-center gap-3 py-2 group",
            !open && animate ? "px-0 justify-center" : "px-1 justify-start"
        )}>
            <div className="w-10 h-10 shrink-0 flex items-center justify-center p-1.5 rounded-xl group-hover:scale-110 transition-transform">
                <img src="/speed.png" alt="careerpilot" className="w-full h-full object-contain" />
            </div>
            <motion.div
                animate={{
                    display: open ? "inline-block" : "none",
                    opacity: open ? 1 : 0,
                }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2"
            >
                <span className="text-xl font-bold text-foreground tracking-tight whitespace-pre">
                    careerpilot
                </span>
            </motion.div>
        </div>
    );
}

function UserSection() {
    const { user, logout } = useAuth();
    const { open, animate, setOpen } = useSidebar();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate("/login");
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    if (!user) return null;

    const displayName = user.displayName || user.email?.split("@")[0] || "User";
    const initials = displayName.charAt(0).toUpperCase();

    return (
        <div className="space-y-3">
            <SidebarDivider />
            <div
                className={cn(
                    "flex items-center gap-3 rounded-2xl bg-muted/50 border border-border transition-all hover:bg-muted",
                    !open && animate ? "p-2 justify-center" : "p-3"
                )}
            >
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 border border-primary/20">
                    <span className="text-primary font-bold text-base">{initials}</span>
                </div>
                <motion.div
                    animate={{
                        display: animate ? (open ? "block" : "none") : "block",
                        opacity: animate ? (open ? 1 : 0) : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 min-w-0"
                >
                    <p className="text-sm font-bold text-foreground truncate">
                        {displayName}
                    </p>
                    <p className="text-xs text-muted-foreground font-medium truncate">{user.email}</p>
                </motion.div>
            </div>
            <button
                onClick={toggleTheme}
                className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 w-full text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer",
                    !open && animate ? "px-0 justify-center" : "justify-start"
                )}
            >
                {theme === 'light' ? <Moon className="w-5 h-5 shrink-0" /> :
                    theme === 'dark' ? <Contrast className="w-5 h-5 shrink-0" /> :
                        <Sun className="w-5 h-5 shrink-0" />}
                <motion.span
                    animate={{
                        display: animate ? (open ? "inline-block" : "none") : "inline-block",
                        opacity: animate ? (open ? 1 : 0) : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className="text-sm font-semibold whitespace-pre"
                >
                    {theme === 'light' ? 'Dark Mode' :
                        theme === 'dark' ? 'High Contrast' :
                            'Light Mode'}
                </motion.span>
            </button>
            <button
                onClick={() => {
                    handleLogout();
                    setOpen(false);
                }}
                className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300 w-full cursor-pointer hover:text-destructive hover:bg-destructive/10",
                    !open && animate ? "px-0 justify-center" : "justify-start"
                )}
            >
                <LogOut className="w-5 h-5 shrink-0" />
                <motion.span
                    animate={{
                        display: animate ? (open ? "inline-block" : "none") : "inline-block",
                        opacity: animate ? (open ? 1 : 0) : 1,
                    }}
                    transition={{ duration: 0.2 }}
                    className="text-sm font-semibold whitespace-pre"
                >
                    Logout
                </motion.span>
            </button>
        </div>
    );
}

export default function AppSidebar({ animate = true }) {
    const [open, setOpen] = useState(false);
    const location = useLocation();
    const { isAdmin } = useAuth();

    useEffect(() => {
        setOpen(false);
    }, [location.pathname]);

    const filteredNavLinks = [
        ...navLinks,
        ...(isAdmin
            ? [
                  {
                      label: "Admin Panel",
                      href: "/admin",
                      icon: <ShieldCheck className="w-5 h-5 shrink-0 text-blue-500" />,
                  },
              ]
            : []),
    ];

    return (
        <>
            <Sidebar open={open} setOpen={setOpen} animate={animate}>
                <SidebarBody className="justify-between gap-4 bg-card border-r border-border overflow-hidden">
                    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                        <Logo />
                        <SidebarDivider />
                        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1">
                            <div className="flex flex-col gap-1">
                                {filteredNavLinks.map((link) => (
                                    <SidebarLink
                                        key={link.href}
                                        link={link}
                                        onClick={() => setOpen(false)}
                                        className="text-muted-foreground hover:text-foreground hover:bg-muted font-semibold transition-all rounded-xl"
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="shrink-0 space-y-2">
                        <UserSection />
                    </div>
                </SidebarBody>
            </Sidebar>

        </>
    );
}

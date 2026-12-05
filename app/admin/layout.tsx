"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { 
    LayoutDashboard, 
    Package, 
    ShoppingCart, 
    Tag, 
    Star, 
    Users, 
    Menu,
    LogOut,
    ExternalLink,
    Settings,
    Wand2,
    History,
    Crown,
    BookOpen,
    UserCog,
    ShieldOff,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAdmin } from "@/lib/admin-context"
import { useAuth } from "@/lib/auth-context"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { areaForPath, type AdminCapability } from "@/lib/admin-access"
import "@/styles/admin.css"

const navigation: { name: string; href: string; icon: typeof LayoutDashboard; area: AdminCapability | null }[] = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard, area: null },
    { name: "✦ Experience Studio", href: "/admin/studio", icon: Wand2, area: "content" },
    { name: "Productos", href: "/admin/productos", icon: Package, area: "products" },
    { name: "Pedidos", href: "/admin/pedidos", icon: ShoppingCart, area: "orders" },
    { name: "Cupones", href: "/admin/cupones", icon: Tag, area: "coupons" },
    { name: "Reseñas", href: "/admin/resenas", icon: Star, area: "reviews" },
    { name: "Usuarios", href: "/admin/usuarios", icon: Users, area: "customers" },
    { name: "Lista VIP", href: "/admin/lista-vip", icon: Crown, area: "customers" },
    { name: "Reclamaciones", href: "/admin/reclamaciones", icon: BookOpen, area: "claims" },
    { name: "Auditoría", href: "/admin/audit", icon: History, area: "audit" },
    { name: "Equipo", href: "/admin/equipo", icon: UserCog, area: "team" },
]

function NoSectionAccess() {
    return (
        <div className="max-w-lg mx-auto text-center py-24 space-y-5" role="alert">
            <ShieldOff className="h-12 w-12 mx-auto text-black/30" strokeWidth={1.25} aria-hidden="true" />
            <h1 className="text-2xl font-serif font-light uppercase tracking-tight">Sección no disponible</h1>
            <p className="text-sm text-black/70 leading-relaxed">
                Tu usuario no tiene permiso para esta sección del panel. Si la necesitas, pide a un Super Admin que la active en Equipo.
            </p>
            <Link href="/admin" className="inline-block text-xs uppercase tracking-widest font-bold underline underline-offset-4">Volver al panel</Link>
        </div>
    )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const { isAdmin, isSuperAdmin, loading, can } = useAdmin()
    const { signOut, profile } = useAuth()
    const [mounted, setMounted] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    // AD-02: Auto-close mobile sheet on route change
    useEffect(() => {
        setMobileOpen(false)
    }, [pathname])

    if (!mounted || loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 rounded-full border-2 border-black/10 border-t-black animate-spin" />
                    <p className="text-black text-[10px] uppercase tracking-[0.2em] font-medium">Cargando Panel...</p>
                </div>
            </div>
        )
    }

    if (!isAdmin) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#FAFAFA] admin-panel">
                <div className="text-center space-y-6 p-12 bg-white border border-black/5 rounded-none max-w-md w-full shadow-sm">
                    <div className="h-20 w-20 bg-red-50 rounded-none flex items-center justify-center mx-auto border border-red-100">
                        <LayoutDashboard className="h-10 w-10 text-red-600" strokeWidth={1.5} />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-serif font-light text-black uppercase tracking-wider">Acceso Denegado</h1>
                        <p className="text-black/60 font-normal text-sm leading-relaxed">No tienes los permisos necesarios para acceder a esta área de administración.</p>
                    </div>
                    <div className="flex flex-col gap-3 pt-4">
                        <Link href="/login" className="w-full">
                            <Button className="admin-btn-primary w-full">Iniciar Sesión</Button>
                        </Link>
                        <Link href="/" className="w-full">
                            <Button variant="ghost" className="text-black/60 hover:text-black w-full uppercase text-[10px] tracking-widest font-semibold transition-colors">
                                Volver a la Tienda
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    const handleLogout = async () => {
        await signOut()
        router.push("/")
    }

    const pageArea = areaForPath(pathname)
    const allowed = !pageArea || can(pageArea)
    const visibleNav = navigation.filter((item) => !item.area || can(item.area))
    const isActiveLink = (href: string) => (href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`))

    if (pathname.startsWith("/admin/studio")) {
        return allowed ? <>{children}</> : <div className="min-h-screen bg-white admin-panel p-8"><NoSectionAccess /></div>
    }

    return (
        <div className="flex h-screen bg-white text-black admin-panel font-sans overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden w-72 border-r border-black/5 bg-white md:flex flex-col z-40 shadow-sm sticky top-0 h-screen shrink-0">
                <div className="p-10">
                    <Link href="/admin" className="flex flex-col gap-1 group">
                        <span className="font-serif text-3xl tracking-tight text-black transition-opacity group-hover:opacity-60">NEZUS</span>
                        <span className="text-[8px] tracking-[0.4em] text-black/60 uppercase font-bold">Admin Dashboard</span>
                    </Link>
                </div>

                <div className="flex-1 px-4 space-y-10 overflow-y-auto" data-lenis-prevent>
                    <div className="space-y-1">
                        <p className="px-4 text-[9px] font-bold uppercase tracking-[0.3em] text-black/55 mb-6">Menú Principal</p>
                        {visibleNav.map((item) => {
                            const isActive = isActiveLink(item.href)
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        "admin-nav-link",
                                        isActive && "active"
                                    )}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </div>                    <div className="space-y-1 pt-8 border-t border-black/5">
                        <p className="px-4 text-[9px] font-bold uppercase tracking-[0.3em] text-black/55 mb-6">Soporte y Ajustes</p>
                        {can("content") && (
                            <Link href="/admin/config" className={cn("admin-nav-link", pathname === "/admin/config" && "active")}>
                                <Settings className="h-4 w-4" />
                                Configuración
                            </Link>
                        )}
                        <Link href="/" target="_blank" className="admin-nav-link text-black hover:underline">
                            <ExternalLink className="h-4 w-4" />
                            Ver Tienda
                        </Link>
                    </div>
                </div>

                <div className="p-8 border-t border-black/5 bg-white">
                    <div className="flex items-center gap-3 px-2 mb-8">
                        <div className="h-10 w-10 bg-black text-white flex items-center justify-center font-bold text-xs">
                            {profile?.full_name?.charAt(0) || "A"}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <p className="text-xs font-bold truncate tracking-tight">{profile?.full_name || "Admin"}</p>
                            <p className="text-[9px] text-black/60 uppercase tracking-[0.2em] font-bold">{isSuperAdmin ? "Super Admin" : "Administrador"}</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-black/60 hover:text-red-600 transition-all hover:bg-red-50/50 group"
                    >
                        <LogOut className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Mobile Nav Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/5 p-4 flex items-center justify-between">
                <Link href="/admin">
                    <span className="font-serif text-xl tracking-tight text-black">Nezus Admin</span>
                </Link>
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Abrir el menú del panel" className="text-black hover:bg-black/5">
                            <Menu className="h-6 w-6" strokeWidth={1.5} />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-72 bg-white border-r border-black/5 p-0">
                        <SheetTitle className="sr-only">Navegación Admin</SheetTitle>
                        <div className="flex flex-col h-full admin-panel text-black bg-white">
                            <div className="p-8 border-b border-black/5">
                                <span className="font-serif text-2xl text-black">Nezus Admin</span>
                            </div>
                            <nav className="flex-1 p-4 space-y-2 mt-4">
                                {visibleNav.map((item) => {
                                    const isActive = isActiveLink(item.href)
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={cn(
                                                "admin-nav-link text-lg py-4",
                                                isActive && "active"
                                            )}
                                        >
                                            <item.icon className="h-5 w-5" />
                                            {item.name}
                                        </Link>
                                    )
                                })}
                                {can("content") && (
                                    <Link
                                        href="/admin/config"
                                        className={cn("admin-nav-link text-lg py-4", pathname === "/admin/config" && "active")}
                                    >
                                        <Settings className="h-5 w-5" />
                                        Configuración
                                    </Link>
                                )}
                            </nav>
                            <div className="p-8 border-t border-black/5">
                                <Button className="admin-btn-primary w-full mb-4" onClick={() => router.push("/")}>
                                    <ExternalLink className="mr-2 h-4 w-4" /> Ver Tienda
                                </Button>
                                <Button variant="ghost" className="w-full text-red-600 hover:bg-red-50 uppercase tracking-widest text-[10px] font-bold transition-all" onClick={handleLogout}>
                                    Cerrar Sesión
                                </Button>
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 md:mt-0 mt-16 relative bg-white overflow-y-auto" data-lenis-prevent>
                <div className="container mx-auto p-6 lg:p-12 max-w-7xl relative">
                    {/* Header Bar */}
                    <div className="hidden md:flex items-center justify-between mb-12">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 bg-black flex items-center justify-center">
                                <LayoutDashboard className="h-5 w-5 text-white" />
                            </div>
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/55">
                                <Link href="/admin" className="hover:text-black transition-colors">Panel</Link> / <span className="text-black">{navigation.find(n => n.href !== "/admin" && isActiveLink(n.href))?.name || (pathname === "/admin/config" ? "Configuración" : "Dashboard")}</span>
                            </h2>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3">
                                <div className="text-right hidden lg:block">
                                    <p className="text-[11px] font-bold uppercase tracking-widest">{profile?.full_name || "Administrador"}</p>
                                    <p className="text-[9px] text-black/60 uppercase tracking-[0.2em] font-bold">Online</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {allowed ? children : <NoSectionAccess />}
                </div>
            </main>
        </div>
    )
}


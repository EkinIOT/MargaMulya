import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    ChartColumn,
    ClipboardCheck,
    ExternalLink,
    Image,
    Inbox,
    LayoutGrid,
    Landmark,
    MapPin,
    Megaphone,
    Newspaper,
    Phone,
    Store,
} from 'lucide-react';
import { PengaturUkuran } from '@/components/admin/pengatur-ukuran';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Pengumuman',
        href: '/admin/pengumuman',
        icon: Megaphone,
    },
    {
        title: 'Berita',
        href: '/admin/berita',
        icon: Newspaper,
    },
    {
        title: 'Agenda',
        href: '/admin/agenda',
        icon: CalendarDays,
    },
    {
        title: 'Galeri foto',
        href: '/admin/galeri',
        icon: Image,
    },
    {
        title: 'Produk UMKM',
        href: '/admin/produk-umkm',
        icon: Store,
    },
    {
        title: 'Destinasi wisata',
        href: '/admin/destinasi-wisata',
        icon: MapPin,
    },
    {
        title: 'Kegiatan dan bukti',
        href: '/admin/kegiatan',
        icon: ClipboardCheck,
    },
    {
        title: 'Data desa',
        href: '/admin/data-desa',
        icon: ChartColumn,
    },
    {
        title: 'Profil desa',
        href: '/admin/profil',
        icon: Landmark,
    },
    {
        title: 'Kontak desa',
        href: '/admin/kontak',
        icon: Phone,
    },
    {
        title: 'Kotak aspirasi',
        href: '/admin/aspirasi',
        icon: Inbox,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Lihat situs publik',
        href: '/',
        icon: ExternalLink,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <PengaturUkuran />
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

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
    MapPinned,
    Megaphone,
    Newspaper,
    Phone,
    Store,
    Waves,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import type { KelompokNav } from '@/components/nav-main';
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

const kelompokNav: KelompokNav[] = [
    {
        items: [{ title: 'Dashboard', href: dashboard(), icon: LayoutGrid }],
    },
    {
        label: 'Informasi publik',
        items: [
            { title: 'Pengumuman', href: '/admin/pengumuman', icon: Megaphone },
            { title: 'Berita', href: '/admin/berita', icon: Newspaper },
            { title: 'Agenda', href: '/admin/agenda', icon: CalendarDays },
            { title: 'Galeri foto', href: '/admin/galeri', icon: Image },
            { title: 'Kotak aspirasi', href: '/admin/aspirasi', icon: Inbox },
        ],
    },
    {
        label: 'Potensi desa',
        items: [
            { title: 'Produk UMKM', href: '/admin/produk-umkm', icon: Store },
            {
                title: 'Destinasi wisata',
                href: '/admin/destinasi-wisata',
                icon: MapPin,
            },
        ],
    },
    {
        label: 'Peta Desa',
        items: [
            {
                title: 'Titik di peta',
                href: '/admin/titik-peta',
                icon: MapPinned,
            },
            {
                title: 'Zona rawan rob',
                href: '/admin/zona-rob',
                icon: Waves,
            },
        ],
    },
    {
        label: 'Data dan pembangunan',
        items: [
            {
                title: 'Kegiatan dan bukti',
                href: '/admin/kegiatan',
                icon: ClipboardCheck,
            },
            { title: 'Data desa', href: '/admin/data-desa', icon: ChartColumn },
        ],
    },
    {
        label: 'Pengaturan desa',
        items: [
            { title: 'Profil desa', href: '/admin/profil', icon: Landmark },
            { title: 'Kontak desa', href: '/admin/kontak', icon: Phone },
        ],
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
                <NavMain kelompok={kelompokNav} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

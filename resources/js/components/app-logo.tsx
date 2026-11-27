import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex h-9 w-12 shrink-0 items-center justify-center group-data-[collapsible=icon]:w-8">
                <AppLogoIcon className="h-8 w-auto group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:w-8" />
            </div>
            <div className="ml-1 grid flex-1 text-left leading-tight">
                <span className="truncate font-semibold">Marga Mulya</span>
                <span className="truncate text-xs text-muted-foreground">
                    Panel admin desa
                </span>
            </div>
        </>
    );
}

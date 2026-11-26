import { Leaf } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-md bg-navy text-white">
                <Leaf className="size-5" strokeWidth={1.8} aria-hidden="true" />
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

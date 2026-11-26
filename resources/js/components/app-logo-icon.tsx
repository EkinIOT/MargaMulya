import { Leaf } from 'lucide-react';

/** Ikon Marga Mulya untuk halaman login dan header. Garis saja, tanpa isian. */
export default function AppLogoIcon({ className }: { className?: string }) {
    return (
        <Leaf
            className={className}
            style={{ fill: 'none' }}
            strokeWidth={1.8}
            aria-hidden="true"
        />
    );
}

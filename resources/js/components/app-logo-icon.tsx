/**
 * Logo Marga Mulya untuk panel admin dan halaman login.
 * `tone="light"` dipakai di atas latar gelap.
 */
export default function AppLogoIcon({
    className,
    tone = 'dark',
}: {
    className?: string;
    tone?: 'dark' | 'light';
}) {
    return (
        <img
            src={
                tone === 'dark'
                    ? '/images/logo/marga-mulya.svg'
                    : '/images/logo/marga-mulya-putih.svg'
            }
            alt=""
            width={760}
            height={486}
            className={className}
        />
    );
}

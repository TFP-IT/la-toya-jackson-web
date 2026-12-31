import SatinCanvas from '@/Components/fx/SatinCanvas';
import portraitUrl from '../../../images/la-toya-red-gown.webp';

/** Sign-in and register: the form first, the portrait beside it on wide screens. */
export default function AuthShell({ children }) {
    return (
        <div className="ltj-page grid lg:grid-cols-2 gap-6 py-6">
            <div className="flex items-center justify-center rounded-[2.25rem] bg-white p-6 sm:p-12">
                <div className="w-full max-w-md">{children}</div>
            </div>
            <div className="hidden lg:flex relative isolate overflow-hidden rounded-[2.25rem] items-end justify-center min-h-[44rem]">
                <SatinCanvas a="#FFBE1A" b="#FFE372" className="-z-10" />
                <img src={portraitUrl} alt="La Toya Jackson in a red gown, looking back over her shoulder" className="ltj-arch h-[40rem] w-[27rem] object-cover object-top" />
            </div>
        </div>
    );
}

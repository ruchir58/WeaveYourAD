import bgWaves from '../assets/bg-waves.jpg';

export default function SoftBackdrop() {
    return (
        <div
            className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#06050a]"
            aria-hidden="true"
        >
            <img
                src={bgWaves}
                alt=""
                className="h-full w-full object-cover object-center select-none"
            />
            <div className="absolute inset-0 bg-black/20" />
        </div>
    );
}

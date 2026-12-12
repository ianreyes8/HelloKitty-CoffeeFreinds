import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { HeartIcon, PastelGoldEnvelopeIcon } from './svg/FoodAndItems';

interface GrandFinaleLetterModalProps {
  onClose: () => void;
}

export const GrandFinaleLetterModal: React.FC<GrandFinaleLetterModalProps> = ({
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2518]/60 p-5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grand-finale-letter-title"
      data-testid="grand-finale-letter-modal"
    >
      {/* Tilted Stationery Envelope/Letter Wrapper */}
      <div className="relative w-full max-w-md animate-letter-unfold">
        {/* Decorative Pastel-Gold Washi Tape holding the letter */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-24 -translate-x-1/2 rotate-[2deg] rounded-sm border border-[#C9962B]/60 bg-[#FFE68D]/85 shadow-sm"
        />

        {/* Stationery Paper Sheet */}
        <div
          className="relative flex max-h-[80dvh] flex-col overflow-hidden rounded-[22px] border-[3px] border-[#C9962B] bg-[#FFFDF5] p-3 shadow-[0_16px_34px_rgba(61,37,24,0.38),0_6px_0_#9E721D] sm:p-4"
          style={{
            backgroundImage:
              'radial-gradient(circle at top right, rgba(255, 226, 130, 0.28), transparent 46%), radial-gradient(circle at bottom left, rgba(255, 209, 220, 0.22), transparent 48%)',
          }}
        >
          {/* Inner Delicate Gold Stationery Frame */}
          <div className="relative flex min-h-0 flex-1 flex-col rounded-[16px] border-[1.5px] border-[#E4BE5E] bg-[#FFFDF8]/90 px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4">
            {/* Close button at top right */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar carta de felicitación"
              className="absolute top-2.5 right-2.5 z-10 flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border-2 border-[#C9962B]/60 bg-[#FFF8DC] text-[#6E4400] transition-colors hover:bg-[#FFE896]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Letter Header */}
            <div className="mb-2 flex flex-col items-center pr-6 pl-6 text-center">
              <div className="mb-1 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#C9962B]" aria-hidden="true" />
                <PastelGoldEnvelopeIcon className="h-6 w-7" />
                <Sparkles className="h-4 w-4 text-[#C9962B]" aria-hidden="true" />
              </div>
              <h2
                id="grand-finale-letter-title"
                className="font-cursive text-2xl font-bold leading-tight text-[#9A5B00] sm:text-3xl"
              >
                ¡Muchas felicidades, eres la mejor de todas!
              </h2>
              <div className="mt-1.5 h-[1.5px] w-32 rounded-full bg-gradient-to-r from-transparent via-[#D4A43A] to-transparent" />
            </div>

            {/* Ruled Cursive Stationery Body */}
            <div
              className="font-cursive min-h-0 flex-1 space-y-3 overflow-y-auto px-1 py-1 text-[18px] leading-[26px] text-[#4A2E20] sm:space-y-3.5 sm:px-2 sm:text-[21px] sm:leading-[28px]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 25px, rgba(212, 164, 58, 0.22) 25px, rgba(212, 164, 58, 0.22) 26px)',
                backgroundAttachment: 'local',
              }}
            >
              <p className="font-semibold text-[#7A4B00]">
                Querida pastelera estrella:
              </p>

              <p>
                ¡Lo lograste por completo! Has cumplido absolutamente todas y cada una de las metas de{' '}
                <span className="font-bold text-[#B83258]">Kitty&apos;s Sweet Café</span>, y no existen palabras suficientes para celebrar lo increíble que eres. Desde aquel primer pastel de fresa hasta dominar cada receta secreta, cada turno en Hora Pico, cada ronda en Infinito y cada rincón decorado de la tienda, demostraste una dedicación, una ternura y un talento verdaderamente únicos.
              </p>

              <p>
                Mimi, Cinnamoroll, Kuromi, Keroppi, Tuxedosam, Pompompurin y Pochacco guardan en el corazón cada postre que les preparaste con tanto esmero y cada sonrisa que les regalaste al otro lado del mostrador. Transformaste una pequeña cafetería de sueños en el lugar más cálido, mágico y feliz del mundo entero, donde la amistad brilla más que cualquier lazo dorado.
              </p>

              <p>
                Quiero recordarte algo muy especial hoy y siempre: no importa qué reto te propongas, dentro o fuera de este café,{' '}
                <span className="font-bold text-[#9A5B00]">
                  eres la mejor de todas
                </span>
                . Tu paciencia, tu alegría, tu forma tan linda de cuidar cada detalle y ese corazón enorme que pones en todo lo que haces te convierten en alguien incomparable, brillante e irremplazable.
              </p>

              <p>
                Guarda esta carta dorada como un abrazo infinito lleno de estrellas, cariño y admiración. ¡Brilla siempre así de alto, porque el mundo es mucho más dulce gracias a ti!
              </p>

              {/* Signature & Pastel Gold Wax Seal */}
              <div className="flex items-end justify-between gap-3 pt-2 pb-1">
                <div>
                  <p className="text-[20px] font-bold text-[#9A5B00] sm:text-[22px]">
                    Con todo nuestro cariño,
                  </p>
                  <p className="flex items-center gap-1.5 text-[21px] font-bold text-[#B83258] sm:text-[23px]">
                    <span>Kitty y todo el Sweet Café</span>
                    <HeartIcon className="inline-block h-4 w-4 shrink-0" />
                  </p>
                </div>

                {/* Decorative Golden Wax Seal */}
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 rotate-[8deg] flex-col items-center justify-center rounded-full border-2 border-[#9E721D] bg-[#FFE082] shadow-[inset_0_2px_4px_rgba(255,255,255,0.85),0_2px_0_#9E721D]"
                >
                  <HeartIcon className="h-5 w-5" />
                  <span className="font-display text-[8px] font-bold tracking-wider text-[#6E4400]">
                    100%
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Action Button */}
            <div className="mt-2.5 flex justify-center pt-1">
              <button
                type="button"
                onClick={onClose}
                className="font-display min-h-[44px] w-full max-w-xs rounded-2xl border-[2.5px] border-[#5C4033] bg-[#FFE082] px-5 py-2 text-sm font-bold text-[#5C4033] shadow-[0_3px_0_#5C4033] transition-transform hover:bg-[#FFEA9F] active:translate-y-0.5 active:shadow-none"
              >
                Guardar carta con cariño
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from "react";
import { MdWarningAmber } from "react-icons/md";

const InfoModal: React.FC = () => {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setOpen(true);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
      <div className="relative bg-gradient-to-br from-neutral-900/90 to-neutral-950/90 border border-yellow-500/40 rounded-2xl p-7 max-w-md w-full shadow-2xl">
        <button
          className="absolute top-3 right-3 text-neutral-400 hover:text-yellow-400 text-2xl transition"
          onClick={() => setOpen(false)}
          aria-label="Close"
        >
          ×
        </button>
        <div className="flex items-center gap-3 mb-3">
          <MdWarningAmber className="text-yellow-400 w-7 h-7 flex-shrink-0" />
          <h2 className="text-xl font-semibold text-yellow-300">
            Advisory Notice
          </h2>
        </div>
        <div className="text-neutral-200 text-sm space-y-4">
          <p>
            <span className="font-semibold text-yellow-200">
              Sentiment scores and predictions are generated using recent news
              and historical market data.
            </span>
          </p>
          <p>
            <span className="text-yellow-300 font-medium">Caution:</span> News
            fetched at any moment may not fully represent all relevant events.
            For example, if only competitor news is available, sentiment may
            appear more negative than reality.
          </p>
          <p>
            <span className="font-semibold text-yellow-200">
              These analytics are not financial advice.
            </span>{" "}
            Always do your own research and consult trusted sources before
            making investment decisions.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InfoModal;

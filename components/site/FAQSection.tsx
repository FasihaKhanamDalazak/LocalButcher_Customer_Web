"use client";

import { gsap } from "gsap";
import React, { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from "react";

// Ported from lb_web/components/FAQSection.tsx. Same copy, layout and elastic dividers, light theme only.

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    id: 1,
    question: "How do I cancel an order?",
    answer: "Open the order from Order History and tap Cancel Order. You can cancel free of charge any time before your butcher accepts and starts preparing it. Once an order is being packed or is out for delivery, it can no longer be cancelled from the app — message us on WhatsApp and we'll do our best to help.",
  },
  {
    id: 2,
    question: "How do I request a refund?",
    answer: "Refunds are automatic for any order that's cancelled before preparation begins or that fails to reach you. The amount is credited to your LocalButcher wallet instantly, or back to your original payment method within 5–7 business days if you'd rather have it there — just let us know on WhatsApp or email.",
  },
  {
    id: 3,
    question: "How do I report a quality issue?",
    answer: "Go to the order in Order History and tap Report an Issue within 24 hours of delivery, adding a photo and a short note. Our team reviews every report personally and will offer a replacement, wallet credit, or refund depending on the issue — no questions asked.",
  },
  {
    id: 4,
    question: "My order is late — what should I do?",
    answer: "Track your rider live from the Order Tracking screen. If your order is significantly delayed past the estimated time, message us on WhatsApp with your order number and we'll check in with the shop right away.",
  },
  {
    id: 5,
    question: "How does the cashback wallet work?",
    answer: "You earn 5% of every order value back as wallet credit, added automatically after delivery. Wallet balance can be used to pay for (or offset) any future order at checkout.",
  },
];

const ElasticLine: React.FC<{ strokeColor: string }> = ({ strokeColor }) => {
  const pathRef = useRef<SVGPathElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const setPath = (y: number) => {
    if (pathRef.current) {
      pathRef.current.setAttribute("d", `M 0 50 Q 500 ${y} 1000 50`);
    }
  };

  const updateLinePosition = (clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relativeY = clientY - rect.top;
    const targetY = 50 + (relativeY - 25) * 2;

    gsap.to(pathRef.current, {
      duration: 0.1,
      overwrite: "auto",
      onUpdate: () => setPath(targetY),
    });
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    updateLinePosition(e.clientY);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length > 0) {
      updateLinePosition(e.touches[0].clientY);
    }
  };

  const handleRelease = () => {
    const currentPath = pathRef.current?.getAttribute("d") || "";
    const parts = currentPath.split(" ");
    const currentY = parts.length >= 6 ? parseFloat(parts[5]) : 50;

    const object = { y: currentY };

    gsap.to(object, {
      y: 50,
      duration: 1.2,
      ease: "elastic.out(1.2, 0.2)",
      onUpdate: () => setPath(object.y),
    });
  };

  useEffect(() => {
    setPath(50);
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleRelease}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleRelease}
      className="relative z-10 -my-[20px] h-[40px] w-full cursor-pointer select-none overflow-visible md:-my-[25px] md:h-[50px]"
    >
      <svg className="pointer-events-none block h-full w-full overflow-visible" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path ref={pathRef} d="M 0 50 Q 500 50 1000 50" stroke={strokeColor} strokeWidth="1" fill="transparent" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};

export const FAQSection: React.FC = () => {
  const [openId, setOpenId] = useState<number | null>(null);
  const toggleFAQ = (id: number) => setOpenId(openId === id ? null : id);

  return (
    <section id="faq" className="min-h-screen scroll-mt-16 overflow-hidden border-t border-line bg-cream px-4 py-16 font-sans text-ink sm:px-8 md:px-16 md:py-24 lg:px-24">
      <div className="mx-auto w-full max-w-5xl">
        <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-widest text-brand">Questions &amp; Answers</span>
        <h2 className="mb-10 text-4xl font-black tracking-tight text-ink sm:text-6xl md:mb-16 md:text-8xl">FAQ</h2>

        <div className="flex w-full flex-col">
          <ElasticLine strokeColor="#E7DCD5" />

          {faqData.map((item) => {
            const isOpen = openId === item.id;

            return (
              <React.Fragment key={item.id}>
                <div className="w-full py-6 md:py-8">
                  <button onClick={() => toggleFAQ(item.id)} className="group flex w-full items-center justify-between text-left focus:outline-none">
                    <span className="pr-4 text-lg font-medium tracking-tight text-ink transition-colors duration-300 group-hover:text-brand sm:text-xl md:pr-8 md:text-2xl lg:text-3xl">
                      {item.question}
                    </span>
                    <span className="shrink-0 text-2xl font-light text-muted transition-transform duration-300 sm:text-3xl">{isOpen ? "−" : "+"}</span>
                  </button>

                  <div className={`grid overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? "mt-4 grid-rows-[1fr] opacity-100 md:mt-6" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base md:text-lg">{item.answer}</p>
                    </div>
                  </div>
                </div>

                <ElasticLine strokeColor="#E7DCD5" />
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;

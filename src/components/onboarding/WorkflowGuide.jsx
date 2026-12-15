import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { useAuthStore } from "../../store/authStore";
import { isDemoUser } from "../../utils/demo";

const guides = [
  {
    match: (path) => path === "/upload",
    targets: ['[data-tour="upload-form"]'],
    title: "1. 기획서를 준비하고 분석을 시작해요",
    body: "테스트·관리자 계정은 샘플 축제를 선택할 수 있어요. 일반 계정은 축제 정보와 기획서를 입력해 주세요. 준비가 끝나면 아래 ‘분석 시작하기’를 눌러 다음 단계로 이동합니다.",
  },
  {
    match: (path) => path === "/analyze" || path === "/analyze/list",
    targets: ['[data-tour="proposal-save"]', '[data-tour="trend-nav"]'],
    title: "2. 분석 내용을 확인하고 저장해요",
    body: "기획서 분석 결과를 확인하고 필요한 내용은 직접 수정하세요. 확인이 끝나면 ‘저장하기’를 눌러 분석 내용을 등록한 뒤, 왼쪽 목차에서 ‘키워드 트렌드 분석’을 열어보세요.",
  },
  {
    match: (path) => path === "/analyze/theme" || path === "/analyze/region_trend",
    targets: ['[data-tour="insight-create"]'],
    title: "3. 트렌드 인사이트를 확인해요",
    body: "키워드·지역 트렌드와 관련 분석 자료를 살펴보세요. 준비가 되면 화면 아래 ‘각 홍보물 프롬프트 생성하기’를 눌러 작품 선택으로 이동합니다.",
  },
  {
    match: (path) => path.startsWith("/create/poster/detail/"),
    targets: ['[data-tour="poster-select"]', '[data-tour="mascot-nav"]'],
    title: "4. 포스터 작품을 골라요",
    body: "마음에 드는 포스터를 확인하고 ‘선택하기’를 누르세요. 데모 계정에서는 미리 준비된 샘플 작품이 선택되어 있어요. 다음에는 왼쪽 목차에서 마스코트를 선택합니다.",
    demoBody: "데모 계정에서는 준비된 포스터 샘플을 보여드려요. 일반 계정은 마음에 드는 포스터를 확인하고 ‘선택하기’를 누르면 됩니다. 왼쪽 목차에서 마스코트 화면으로 이동하세요.",
  },
  {
    match: (path) => path.startsWith("/create/mascort/detail/"),
    targets: ['[data-tour="derivative-panel"]'],
    title: "5. 마스코트 작품도 골라요",
    body: "포스터와 어울리는 마스코트를 선택하세요. 데모 계정은 미리 준비된 샘플을 사용합니다. 오른쪽에서 만들 홍보물을 확인하고 ‘파생 만들기’를 누르면 제작이 시작됩니다.",
    demoBody: "데모 계정에서는 준비된 마스코트 샘플을 사용해요. 오른쪽에서 만들어 볼 홍보물을 확인하고 ‘파생 만들기’를 누르면 결과를 볼 수 있습니다.",
  },
  {
    match: (path) => path === "/create/upload",
    targets: ['[data-tour="derivative-submit"]'],
    title: "6. 홍보물 제작을 시작해요",
    body: "선택한 포스터와 마스코트를 바탕으로 만들 홍보물을 확인하고 ‘파생 만들기’를 눌러 결과를 확인하세요.",
  },
];

const accountKey = (member) => member?.memberNo || member?.id || member?.email || "account";

export default function WorkflowGuide() {
  const location = useLocation();
  const member = useAuthStore((s) => s.member);
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState(null);
  const guide = useMemo(
    () => guides.find((item) => item.match(location.pathname)),
    [location.pathname]
  );
  const seenKey = `acc-workflow-guide-seen:${accountKey(member)}`;

  useEffect(() => {
    if (!member || !guide || localStorage.getItem(seenKey)) return;
    setOpen(true);
  }, [member, guide, seenKey]);

  useEffect(() => {
    if (!open || !guide) {
      setRect(null);
      return undefined;
    }
    let frame;
    let didInitialScroll = false;
    const locate = () => {
      const targets = guide.targets.map((selector) => document.querySelector(selector)).filter(Boolean);
      if (targets.length && !didInitialScroll) {
        targets[0].scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        didInitialScroll = true;
      }
      setRect(targets.map((target) => {
        const bounds = target.getBoundingClientRect();
        return { top: bounds.top, left: bounds.left, width: bounds.width, height: bounds.height };
      }));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(locate);
    };
    const timer = window.setTimeout(schedule, 150);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      observer.disconnect();
    };
  }, [open, guide, location.pathname]);

  if (!member || !guide) return null;

  const close = () => {
    localStorage.setItem(seenKey, "1");
    setOpen(false);
  };
  const startAgain = () => {
    localStorage.removeItem(seenKey);
    setOpen(true);
  };

  return createPortal(
    <>
      {!open && (
        <button
          type="button"
          onClick={startAgain}
          className="fixed bottom-5 right-5 z-[90] rounded-full border border-indigo-300/30 bg-slate-900/90 px-4 py-2.5 text-sm font-semibold text-white shadow-xl backdrop-blur hover:bg-slate-800"
        >
          <i className="bi bi-compass mr-2 text-indigo-300" />사용 방법
        </button>
      )}
      {open && (
        <div className="fixed inset-0 z-[100] pointer-events-none" aria-live="polite">
          <svg
            className="fixed inset-0 z-[90] h-full w-full"
            viewBox={`0 0 ${window.innerWidth} ${window.innerHeight}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            onClick={(event) => event.stopPropagation()}
          >
            <defs>
              <clipPath id="acc-guide-click-shield">
                <path
                  fillRule="evenodd"
                  d={`M0 0 H${window.innerWidth} V${window.innerHeight} H0 Z ${(rect || []).map(({ top, left, width, height }) => `M${left - 5} ${top - 5} H${left + width + 5} V${top + height + 5} H${left - 5} Z`).join(" ")}`}
                />
              </clipPath>
            </defs>
            <rect width="100%" height="100%" fill="rgba(4, 8, 20, .70)" clipPath="url(#acc-guide-click-shield)" />
            {(rect || []).map((box, index) => (
              <rect key={index} x={box.left - 5} y={box.top - 5} width={box.width + 10} height={box.height + 10} rx="12" fill="none" stroke="#fcd34d" strokeWidth="2" pointerEvents="none" />
            ))}
          </svg>
          <section className="pointer-events-auto fixed bottom-6 left-1/2 z-[110] w-[min(92vw,560px)] -translate-x-1/2 rounded-2xl border border-slate-600 bg-[#0b1220] p-5 text-white shadow-[0_20px_70px_rgba(0,0,0,.75)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-bold text-amber-200">{guide.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  {(isDemoUser() && guide.demoBody) || guide.body}
                </p>
                {!rect?.length && <p className="mt-2 text-xs text-amber-200/80">강조할 영역을 불러오는 중입니다. 닫기 버튼으로 언제든 안내를 닫을 수 있어요.</p>}
              </div>
              <button type="button" onClick={close} aria-label="안내 닫기" className="shrink-0 rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white">
                <i className="bi bi-x-lg" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-xs text-slate-400">안내를 닫아도 화면 오른쪽 아래에서 다시 열 수 있어요.</span>
              <button type="button" onClick={close} className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-200">확인</button>
            </div>
          </section>
        </div>
      )}
    </>,
    document.body
  );
}

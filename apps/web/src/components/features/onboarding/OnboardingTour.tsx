"use client";

import { useEffect, useState, useRef, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { driver, type DriveStep, type Driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useAuth } from "@/providers";
import { completeOnboarding } from "@/app/actions/user";

// Steps do tour organizados por pagina
const tourSteps: Record<string, DriveStep[]> = {
  "/dashboard": [
    {
      element: "#tour-balance",
      popover: {
        title: "💰 Seu saldo",
        description: "Aqui você vê sua grana atual: entradas menos saídas. Simples assim!",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: "#tour-quick-actions",
      popover: {
        title: "➕ Adicione transações",
        description: "Clique em 'Gastei' ou 'Entrou' para registrar suas movimentações rapidinho!",
        side: "top",
        align: "center",
      },
    },
  ],
  "/transactions": [
    {
      element: "#tour-transactions-list",
      popover: {
        title: "📊 Suas transações",
        description: "Aqui ficam todas as suas movimentações. Você pode filtrar por tipo e período!",
        side: "top",
        align: "center",
      },
    },
  ],
  "/summary": [
    {
      element: "#tour-summary-chart",
      popover: {
        title: "📈 Resumo mensal",
        description: "Veja gráficos e análises dos seus gastos por categoria. Perfeito pra entender pra onde vai sua grana!",
        side: "top",
        align: "center",
      },
    },
  ],
  "/goals": [
    {
      element: "#tour-goals-header",
      popover: {
        title: "🎯 Suas metas",
        description: "Crie metas e defina quanto % do saldo vai pra cada uma. O progresso é automático!",
        side: "bottom",
        align: "start",
      },
    },
  ],
  "/settings": [
    {
      element: "#tour-settings-header",
      popover: {
        title: "⚙️ Configurações",
        description: "Aqui você gerencia seu perfil, notificações, contas vinculadas e muito mais!",
        side: "bottom",
        align: "start",
      },
    },
  ],
};

// Ordem das paginas no tour
const tourPages = ["/dashboard", "/transactions", "/summary", "/goals", "/settings"];

export function OnboardingTour() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  const tourDriverRef = useRef<Driver | null>(null);
  const currentPageIndexRef = useRef(0);
  const isActiveRef = useRef(false);
  const isFinishingRef = useRef(false);

  const [shouldStart, setShouldStart] = useState(false);

  // Cleanup function
  const cleanup = () => {
    if (tourDriverRef.current) {
      tourDriverRef.current.destroy();
      tourDriverRef.current = null;
    }
  };

  // Finish tour
  const finishTour = () => {
    if (isFinishingRef.current) return;
    isFinishingRef.current = true;

    cleanup();
    isActiveRef.current = false;
    // Limpa o estado do localStorage
    localStorage.removeItem("onboarding-tour-page");

    startTransition(async () => {
      await completeOnboarding();
      await refreshUser();
    });
  };

  // Run steps for current page
  const runCurrentPageSteps = () => {
    if (!isActiveRef.current) return;

    const currentPage = tourPages[currentPageIndexRef.current];
    if (pathname !== currentPage) return;

    const steps = tourSteps[currentPage];
    if (!steps) return;

    // Destroy previous driver if exists
    cleanup();

    // Delay maior para garantir que elementos sejam renderizados
    setTimeout(() => {
      const validSteps = steps.filter((step) => {
        if (!step.element) return true;
        return document.querySelector(step.element as string);
      });

      if (validSteps.length === 0) {
        // Skip to next page if no elements found
        goToNextPage();
        return;
      }

      const isLastPage = currentPageIndexRef.current === tourPages.length - 1;

      const driverInstance = driver({
        showProgress: true,
        animate: true,
        overlayColor: "rgba(0, 0, 0, 0.75)",
        stagePadding: 12,
        stageRadius: 12,
        popoverClass: "dindin-tour-popover",
        progressText: "{{current}} de {{total}}",
        nextBtnText: "Próximo",
        prevBtnText: "Voltar",
        doneBtnText: isLastPage ? "Finalizar" : "Próxima tela",
        allowClose: true,
        smoothScroll: true,
        steps: validSteps,
        onDestroyed: () => {
          // Chamado quando o tour termina naturalmente (botao "Próxima tela" ou "Finalizar")
          if (!isFinishingRef.current && isActiveRef.current) {
            if (isLastPage) {
              finishTour();
            } else {
              goToNextPage();
            }
          }
        },
        onCloseClick: () => {
          // Chamado quando clica no X
          finishTour();
        },
      });

      tourDriverRef.current = driverInstance;
      driverInstance.drive();
    }, 600);
  };

  // Go to next page or finish
  const goToNextPage = () => {
    const nextPageIndex = currentPageIndexRef.current + 1;

    if (nextPageIndex < tourPages.length) {
      currentPageIndexRef.current = nextPageIndex;
      // Salva o estado no localStorage antes de navegar
      localStorage.setItem("onboarding-tour-page", String(nextPageIndex));
      router.push(tourPages[nextPageIndex]);
    } else {
      finishTour();
    }
  };

  // Start tour when user is new
  useEffect(() => {
    if (user && !user.hasCompletedOnboarding && !shouldStart && !isFinishingRef.current) {
      const timer = setTimeout(() => {
        setShouldStart(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [user, shouldStart]);

  // Initialize tour
  useEffect(() => {
    if (!shouldStart || isActiveRef.current) return;

    isActiveRef.current = true;

    // Recupera o índice salvo no localStorage
    const savedPage = localStorage.getItem("onboarding-tour-page");
    currentPageIndexRef.current = savedPage ? parseInt(savedPage) : 0;

    const targetPage = tourPages[currentPageIndexRef.current];

    // Navigate to target page if not there
    if (pathname !== targetPage) {
      router.push(targetPage);
    } else {
      runCurrentPageSteps();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldStart]);

  // Run steps when pathname changes (after navigation)
  useEffect(() => {
    if (!isActiveRef.current) return;

    const currentPage = tourPages[currentPageIndexRef.current];
    if (pathname === currentPage) {
      runCurrentPageSteps();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  // CSS customizado para o popover
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .dindin-tour-popover {
        background: hsl(var(--background)) !important;
        color: hsl(var(--foreground)) !important;
        border: 1px solid hsl(var(--border)) !important;
        border-radius: 12px !important;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
      }
      .dindin-tour-popover .driver-popover-title {
        font-size: 1.1rem !important;
        font-weight: 700 !important;
      }
      .dindin-tour-popover .driver-popover-description {
        color: hsl(var(--muted-foreground)) !important;
      }
      .dindin-tour-popover .driver-popover-progress-text {
        color: hsl(var(--muted-foreground)) !important;
      }
      .dindin-tour-popover button {
        background: hsl(var(--primary)) !important;
        color: hsl(var(--primary-foreground)) !important;
        border: none !important;
        border-radius: 6px !important;
        padding: 8px 16px !important;
        font-weight: 500 !important;
        text-shadow: none !important;
      }
      .dindin-tour-popover button:hover {
        opacity: 0.9 !important;
      }
      .dindin-tour-popover .driver-popover-prev-btn {
        background: hsl(var(--muted)) !important;
        color: hsl(var(--muted-foreground)) !important;
      }
      .dindin-tour-popover .driver-popover-close-btn {
        background: transparent !important;
        color: hsl(var(--muted-foreground)) !important;
        padding: 4px !important;
      }
      .driver-overlay {
        background: rgba(0, 0, 0, 0.75) !important;
      }
      .driver-active-element {
        box-shadow: 0 0 0 5px rgba(59, 130, 246, 0.8), 0 0 20px rgba(59, 130, 246, 0.4) !important;
        outline: none !important;
        position: relative !important;
        z-index: 10000 !important;
      }
      .driver-highlighted-element {
        box-shadow: 0 0 0 5px rgba(59, 130, 246, 0.8), 0 0 20px rgba(59, 130, 246, 0.4) !important;
        outline: none !important;
        position: relative !important;
        z-index: 10000 !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return null;
}

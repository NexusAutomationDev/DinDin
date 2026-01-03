"use client";

import { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, X, Loader2 } from "lucide-react";
import { useAuth } from "@/providers";
import { completeOnboarding } from "@/app/actions/user";

interface OnboardingStep {
  emoji: string;
  title: string;
  description: string;
  tip?: string;
}

const steps: OnboardingStep[] = [
  {
    emoji: "👋",
    title: "Bem-vindo ao DinDin!",
    description: "Seu app de controle de gastos simples e visual. Vamos te mostrar como usar!",
    tip: "Leva menos de 1 minuto",
  },
  {
    emoji: "💸",
    title: "Registre seus gastos",
    description: "Clique em '+Gasto' ou '+Entrada' para adicionar suas movimentações. Escolha uma categoria e pronto!",
    tip: "Quanto mais registrar, melhor o controle",
  },
  {
    emoji: "📊",
    title: "Acompanhe seu saldo",
    description: "Na tela principal você vê seu saldo atual: entradas menos saídas. Simples assim!",
    tip: "O saldo atualiza automaticamente",
  },
  {
    emoji: "🎯",
    title: "Crie metas automáticas",
    description: "Defina metas e escolha quanto % do seu saldo vai pra cada uma. O progresso é calculado automaticamente!",
    tip: "Ex: 20% do saldo vai pra 'Viagem'",
  },
  {
    emoji: "🔥",
    title: "Mantenha seu streak",
    description: "Registre pelo menos uma transação por dia e mantenha sua sequência. Quanto maior o streak, melhor!",
    tip: "Ganhe badges por manter o streak",
  },
  {
    emoji: "🚀",
    title: "Pronto pra começar!",
    description: "Agora é só começar a usar. Adicione sua primeira transação e veja a mágica acontecer!",
  },
];

export function OnboardingModal() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    // Verifica se o usuario ja completou o onboarding
    if (user && !user.hasCompletedOnboarding) {
      // Pequeno delay pra nao aparecer instantaneamente
      const timer = setTimeout(() => setOpen(true), 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleComplete = () => {
    startTransition(async () => {
      await completeOnboarding();
      setOpen(false);
    });
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-sm p-0 gap-0 overflow-hidden">
        <DialogTitle className="sr-only">Bem-vindo ao DinDin</DialogTitle>
        <DialogDescription className="sr-only">
          Tutorial de introducao ao app
        </DialogDescription>
        {/* Header com botao de pular */}
        <div className="flex justify-end p-3">
          <button
            onClick={handleSkip}
            disabled={isPending}
            className="text-muted-foreground hover:text-foreground text-sm flex items-center gap-1 disabled:opacity-50"
          >
            Pular
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Conteudo do step */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="px-6 pb-6 text-center"
          >
            <div className="text-6xl mb-4">{step.emoji}</div>
            <h2 className="text-xl font-bold mb-2">{step.title}</h2>
            <p className="text-muted-foreground mb-4">{step.description}</p>
            {step.tip && (
              <div className="bg-primary/10 text-primary rounded-lg px-3 py-2 text-sm">
                {step.tip}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Indicadores de progresso */}
        <div className="flex justify-center gap-1.5 pb-4">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === currentStep
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>

        {/* Botoes de navegacao */}
        <div className="flex gap-2 p-4 border-t bg-muted/30">
          {!isFirstStep && (
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={isPending}
              className="flex-1"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Voltar
            </Button>
          )}
          <Button
            onClick={handleNext}
            disabled={isPending}
            className={isFirstStep ? "w-full" : "flex-1"}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isLastStep ? (
              "Começar!"
            ) : (
              <>
                Próximo
                <ChevronRight className="h-4 w-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

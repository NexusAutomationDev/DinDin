import { Suspense } from "react";
import { ShareContent } from "./share-content";

function ShareLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-muted-foreground">Processando...</p>
      </div>
    </div>
  );
}

export default function SharePage() {
  return (
    <Suspense fallback={<ShareLoading />}>
      <ShareContent />
    </Suspense>
  );
}

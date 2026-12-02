import { Switch, Route } from "wouter";
import { lazy, Suspense } from "react";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/LandingPage";
import Planos from "@/pages/Planos";
import Suporte from "@/pages/Suporte";
import ExcluirConta from "@/pages/ExcluirConta";
import Indique from "@/pages/Indique";
import IndiqueTermos from "@/pages/IndiqueTermos";

const Registro = lazy(() => import("@/pages/registro"));

const PageLoading = () => (
  <div className="h-screen flex items-center justify-center">
    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
  </div>
);

// As páginas antigas (login, checkout, testes) são redirecionadas em server/index.ts
export default function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Switch>
        <Route path="/" component={LandingPage}/>
        <Route path="/planos" component={Planos}/>
        <Route path="/suporte" component={Suporte}/>
        <Route path="/indique/termos" component={IndiqueTermos}/>
        <Route path="/indique" component={Indique}/>
        <Route path="/excluir-conta" component={ExcluirConta}/>
        <Route path="/registro" component={Registro}/>
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

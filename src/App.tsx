import { Routes, Route, Navigate } from "react-router-dom";
import { Login } from "./pages/Login";
import { Class } from "./pages/Class";

import { useTheme } from "./Context/ThemeContext";
import { useAuth } from "./Context/AuthProvider";
import { useEffect, useState } from "react";
import { Loader } from "./pages/loader";

import "./Stylles/Loader.css";
import { PageNotFound } from "./pages/PageNotFound";
import { Header } from "./components/Header";
import { Aside } from "./components/Aside";
import { Config } from "./pages/Config";

import { Admin } from "./pages/Admin";
import { Relatorio } from "./pages/Relatorio";
import { Navigation } from "./pages/Navigation";
import { UserInformation } from "./pages/UserInformation";
import { ProductProvider } from "./Context/DataContext";
import { Feed } from "./pages/Feed";

function App() {
  const { state } = useAuth();
  const [loading, setLoading] = useState(true);
  const { darkMode } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`${darkMode ? "bg-gray-900" : "bg-gray-100"} font-Poppins`}>
      <>
        {state.token && (
          <>
            <Header />
            <Aside />
          </>
        )}

        <Routes>
          {/* Rota "Relatório" acessível para todos */}
          <Route
            path="/loader"
            element={<Loader />}
          />
          <Route
            path="/relatorio"
            element={loading ? <Loader /> : <Relatorio />}
          />

          {state.token === null ? (
            <>
              <Route path="/login" element={loading ? <Loader /> : <Login />} />
              <Route path="/*" element={<Navigate to="/login" />} />
            </>
          ) : (
            <>
              {/* Rotas acessíveis com token */}
              {/* <Route path="/galardao" element={loading ? <Loader /> : <Home />} /> */}
              <Route path="/loader" element={<Loader />} />
              <Route
                path="/galardao"
                element={
                  loading ? (
                    <Loader />
                  ) : (
                    <ProductProvider>
                      <Class />
                    </ProductProvider>
                  )
                }
              />

              <Route path="/" element={loading ? <Loader /> : <Navigation />} />
              <Route path="/feed" element={loading ? <Loader /> : <Feed />} />

              <Route
                path="/config"
                element={loading ? <Loader /> : <Config />}
              />
              <Route path="/myself" element={loading ? <Loader /> : <UserInformation />} />
              {state.level === "ADMIN" && (
                <Route
                  path="/admin"
                  element={loading ? <Loader /> : <Admin />}
                />
              )}
              <Route path="/*" element={<PageNotFound />} />
            </>
          )}
        </Routes>
      </>
    </div>
  );
}

export default App;

import { Routes, Route, useLocation } from "react-router-dom";
import MiniVariantDrawerEnhanced from "./Componenet/Drawer";
import AddTransaction from "./Componenet/Addbutton";
import Overview from "./Pages/OverviewPage";
import AddTransactionform from "./Pages/Addtransaction";
import Income from "./Pages/Income";
import Expenses from "./Pages/Expenses";
import Analytics from "./Pages/Analytics";
import Settings from "./Pages/Settings";
import Signup from "./Auth/Signup";
import Signin from "./Auth/Signin";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/config";
import ThemeToggle from "./Componenet/ThemeToggle";
import "./App.css";

// الصفحات اللي فيها Header (السيرش + الأفاتار) فيها الزرار جواه، الباقي بياخد صف صغير فوق على اليمين
const PAGES_WITH_HEADER = ["/overview", "/add"];

function PageTopBar() {
  const { pathname } = useLocation();
  if (PAGES_WITH_HEADER.includes(pathname.toLowerCase())) return null;
  return (
    <div className="page-topbar">
      <ThemeToggle />
    </div>
  );
}


function App() {
    useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        localStorage.setItem(
          "user",
          JSON.stringify({
            uid: user.uid,
            email: user.email,
            name: user.displayName || "User",
            photo: user.photoURL || null,
          })
        );
      } else {
        localStorage.removeItem("user");
      }
    });

    return () => unsub();
  }, []);
  return (
    <>
      <Routes>
        <Route path="/" element={<Signup />} />
        <Route path="/signin" element={<Signin />} />
        <Route
          path="/*"
          element={
            <>
              <MiniVariantDrawerEnhanced />
              <AddTransaction />
              <main className="app-content">
                <PageTopBar />
                <Routes>
                  <Route path="/Overview" element={<Overview />} />
                  <Route path="/add" element={<AddTransactionform />} />
                  <Route path="/income" element={<Income />} />
                  <Route path="/expense" element={<Expenses />} />
                  <Route path="/reports" element={<Analytics />} />
                  <Route path="/settings" element={<Settings />} />
                </Routes>
              </main>
            </>
          }
        />
      </Routes>
    </>
  );
}

export default App;

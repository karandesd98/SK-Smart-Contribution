import React, { useState } from "react";
import { Button } from "./ui/button";
import { NavLink, useNavigate, useLocation } from "react-router";
import useAuth from "@/auth/store";
import {
  Menu,
  X,
  LogOut,
  User,
  BarChart3,
  Home,
  HandCoins,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

function Navbar() {
  const checkLogin = useAuth((state) => state.checkLogin);
  const user = useAuth((state) => state.user);
  const logout = useAuth((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const isAdmin = user?.roles?.some((r) => r.name === "ROLE_ADMIN");

  const navLinks = checkLogin()
    ? isAdmin
      ? [
          { label: t("nav.dashboard"), path: "/dashboard", icon: BarChart3 },
          { label: t("nav.contributions"), path: "/dashboard/contributions", icon: HandCoins },
          { label: t("nav.contributors"), path: "/dashboard/contributors", icon: User },
        ]
      : [
          { label: t("nav.dashboard"), path: "/dashboard", icon: BarChart3 },
          { label: t("nav.profile"), path: "/dashboard/profile", icon: User },
        ]
    : [
        { label: t("nav.home"), path: "/", icon: Home },
      ];

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => navigate("/")}
          >
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center group-hover:shadow-lg transition-all duration-300">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white tracking-tight hidden sm:inline">
              ContribCalc
            </span>
            <span className="font-bold text-lg text-gray-900 dark:text-white tracking-tight sm:hidden">
              CC
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink key={link.path} to={link.path} end={link.path === "/dashboard"}>
                  {({ isActive: routeActive }) => (
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      className={`px-4 py-2 rounded-md flex items-center gap-2 font-medium transition-all duration-200 ${
                        routeActive
                          ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden lg:inline">{link.label}</span>
                    </motion.button>
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />
            {checkLogin() ? (
              <>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {user?.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {isAdmin ? `🔑 ${t("nav.admin")}` : `👤 ${t("nav.guest")}`}
                    </span>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleLogout}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors"
                  title={t("nav.logout")}
                >
                  <LogOut className="w-5 h-5" />
                </motion.button>
              </>
            ) : (
              <>
                <NavLink to="/login">
                  <Button
                    size="sm"
                    variant="outline"
                    className="font-medium"
                  >
                    {t("nav.login")}
                  </Button>
                </NavLink>
                <NavLink to="/signup">
                  <Button
                    size="sm"
                    className="font-medium bg-blue-600 hover:bg-blue-700 text-white "
                  >
                    {t("nav.signup")}
                  </Button>
                </NavLink>
              </>
            )}

          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <LanguageSwitcher />
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
            >
              {isOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Menu */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: isOpen ? 1 : 0, height: isOpen ? "auto" : 0 }}
          transition={{ duration: 0.2 }}
          className="md:hidden overflow-hidden border-t border-gray-200 dark:border-gray-800"
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink key={link.path} to={link.path} end={link.path === "/dashboard"}>
                  {({ isActive: routeActive }) => (
                    <motion.button
                      onClick={() => setIsOpen(false)}
                      className={`w-full text-left px-4 py-3 rounded-md flex items-center gap-2 font-medium transition-all duration-200 ${
                        routeActive
                          ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.label}
                    </motion.button>
                  )}
                </NavLink>
              );
            })}

            {checkLogin() ? (
              <>
                <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 mt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {user?.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {isAdmin ? `🔑 ${t("nav.admin")}` : `👤 ${t("nav.guest")}`}
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={handleLogout}
                    size="sm"
                    variant="outline"
                    className="w-full text-red-600 dark:text-red-400"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {t("nav.logout")}
                  </Button>
                </div>
              </>
            ) : (
              <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 mt-2 space-y-2">
                <NavLink to="/login" className="block">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full font-medium"
                  >
                    {t("nav.login")}
                  </Button>
                </NavLink>
                <NavLink to="/signup" className="block">
                  <Button
                    size="sm"
                    className="w-full font-medium bg-blue-600 hover:bg-blue-700 text-white "
                  >
                    {t("nav.signup")}
                  </Button>
                </NavLink>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </nav>
  );
}

export default Navbar;

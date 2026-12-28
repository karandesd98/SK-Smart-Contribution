import { motion } from "framer-motion";
import useAuth from "@/auth/store";
import AdminDashboard from "./AdminDashboard";
import GuestDashboard from "./GuestDashboard";

function Userhome() {
  const user = useAuth((state) => state.user);

  // Check if user has ROLE_ADMIN in their roles array
  const isAdmin = user?.roles?.some((r) => r.name === "ROLE_ADMIN");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {isAdmin ? <AdminDashboard /> : <GuestDashboard />}
    </motion.div>
  );
}

export default Userhome;

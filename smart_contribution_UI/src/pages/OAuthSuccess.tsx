import useAuth from "@/auth/store";
import { getHomePath } from "@/auth/roles";
import { Spinner } from "@/components/ui/spinner";
import { refreshToken } from "@/services/AuthService";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

function OAuthSuccess() {
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const changeLocalLoginData = useAuth((state) => state.changeLocalLoginData);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    async function getAccessToken() {
      if (!isRefreshing) {
        //refresh token ki api call
        setIsRefreshing(true);
        try {
          const responseLoginData = await refreshToken();
          console.log(responseLoginData);
          //login:
          changeLocalLoginData(
            responseLoginData.accessToken,
            responseLoginData.user,
            true
          );

          toast.success(t("auth.loginSuccess"));
          navigate(getHomePath(responseLoginData.user));
        } catch (error) {
          toast.error(t("auth.loginError"));
          console.log(error);
        } finally {
          setIsRefreshing(false);
        }
      }
    }

    getAccessToken();
  }, []);

  return (
    <div className="p-10 flex flex-col gap-3 justify-center items-center">
      <Spinner />
      <h1 className="text-2xl font-semibold">{t("common.pleaseWait")}</h1>
    </div>
  );
}

export default OAuthSuccess;

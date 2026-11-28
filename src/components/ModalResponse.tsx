import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { CheckCircle, XCircle, Info, Warning } from "phosphor-react";

interface ResponseModalProps {
  open: boolean;
  onClose: () => void;
  status: "success" | "error" | "info" | "warning";
  response: string;
}

export function ModalResponse({
  open,
  onClose,
  status,
  response,
}: ResponseModalProps) {
  const [visible, setVisible] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!open) {
      setVisible(false);
      setClosing(false);
      return;
    }

    setVisible(true);
    setClosing(false);

    const closeTimer = setTimeout(() => {
      setClosing(true);
    }, 2700);

    const removeTimer = setTimeout(() => {
      setVisible(false);
      onClose();
    }, 3000);

    return () => {
      clearTimeout(closeTimer);
      clearTimeout(removeTimer);
    };
  }, [open, onClose]);

  const styles = {
    success: {
      container:
        "bg-green-100 dark:bg-green-900 border-green-500 dark:border-green-700 text-green-900 dark:text-green-100 hover:bg-green-200 dark:hover:bg-green-800",
      icon: <CheckCircle size={22} weight="fill" />,
      iconColor: "text-green-600 dark:text-green-400",
      title: "Sucesso",
    },
    error: {
      container:
        "bg-red-100 dark:bg-red-900 border-red-500 dark:border-red-700 text-red-900 dark:text-red-100 hover:bg-red-200 dark:hover:bg-red-800",
      icon: <XCircle size={22} weight="fill" />,
      iconColor: "text-red-600 dark:text-red-400",
      title: "Erro",
    },
    info: {
      container:
        "bg-blue-100 dark:bg-blue-900 border-blue-500 dark:border-blue-700 text-blue-900 dark:text-blue-100 hover:bg-blue-200 dark:hover:bg-blue-800",
      icon: <Info size={22} weight="fill" />,
      iconColor: "text-blue-600 dark:text-blue-400",
      title: "Informação",
    },
    warning: {
      container:
        "bg-yellow-100 dark:bg-yellow-900 border-yellow-500 dark:border-yellow-700 text-yellow-900 dark:text-yellow-100 hover:bg-yellow-200 dark:hover:bg-yellow-800",
      icon: <Warning size={22} weight="fill" />,
      iconColor: "text-yellow-600 dark:text-yellow-400",
      title: "Atenção",
    },
  };

  const currentStyle = styles[status];

  if (!open) return null;

  return (
    <Box
      className={`
      fixed bottom-5 right-5 z-[9999] w-[90%] max-w-sm
      transition-all duration-300 ease-in-out
      ${closing ? "translate-x-10 opacity-0" : "translate-x-0 opacity-100"}
    `}
    >
      <div
        role="alert"
        className={`flex items-center gap-3 rounded-xl border-l-4 p-4 shadow-xl transition duration-300 ease-in-out hover:scale-[1.02] ${currentStyle.container}`}
      >
        <span className={`shrink-0 ${currentStyle.iconColor}`}>
          {currentStyle.icon}
        </span>

        <div className="min-w-0 flex-1">
          <Typography sx={{ fontSize: "15px", fontWeight: 700 }}>
            {currentStyle.title}
          </Typography>

          <Typography sx={{ fontSize: "13px", fontWeight: 600 }}>
            {response}
          </Typography>
        </div>
      </div>
    </Box>
  );
}

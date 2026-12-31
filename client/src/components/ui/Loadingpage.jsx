import React from "react";
import { motion } from "framer-motion";

const Loading = ({ text = "Loading..." }) => {
    return (
        <div className="flex flex-col items-center justify-center gap-5 min-h-screen">
            <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                    <motion.div
                        key={i}
                        className="w-3 h-3 bg-indigo-500 rounded-full"
                        animate={{ y: [0, -12, 0] }}
                        transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            delay: i * 0.2,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>
            <motion.p
                className="text-gray-500 text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {text}
            </motion.p>
        </div>
    );
};

export default Loading;
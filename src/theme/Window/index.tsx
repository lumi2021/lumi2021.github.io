import clsx from "clsx";
import styles from "./styles.module.css";

type WindowProps = {
    title: string;
    maximized?: boolean;
};

export function Window({ title }: WindowProps) {
    return (
        <div className={styles.window}>
            <div> { /* Spacer */ } </div>
            
            <p>{title}</p>

            <div className={clsx(styles.control)}>
                <div className={clsx(styles.btn1)}></div>
                <div className={clsx(styles.btn2)}></div>
                <div className={clsx(styles.btn3)}></div>
            </div>
        </div>
    );
}

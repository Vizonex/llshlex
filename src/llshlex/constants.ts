export type IntDict = Readonly<Record<string, number>>;

export const ERROR = {
    OK : 0,
    PAUSED: 1,
    // User callback errors
    USER: 2, // span error.
    USER_CB_PARAM_BEGIN : 3, 
    USER_CB_PARAM_COMPLETE: 4,
} as const;


export default {
    ERROR
};

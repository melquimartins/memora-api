export default {
    extends: ["@commitlint/config-conventional"],
    rules: {
        "header-max-length": [1, "always", 120],
        "body-max-line-length": [0, "always", Infinity],
    },
};

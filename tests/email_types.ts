export type EmailCases = {
    name: string,
    value: string,
    verdict: string,
    rules: string[]
}

export type Rule = {
    code: string,
    error: string,
    label: string
}

export type RulesList = {
    has_at: Rule;
    single_at: Rule;
    parts: Rule;
    domain_dot: Rule;
    no_spaces: Rule;
    allowed_chars: Rule;
}




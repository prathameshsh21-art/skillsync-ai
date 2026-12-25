package com.skillsync.backend.ai;

import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * Deterministic, offline fallback used only when explicitly configured as primary or fallback.
 * Clearly discloses that it is a rule-based response rather than a live LLM.
 */
@Component
public class RuleBasedAiProvider implements AiProvider {

    public static final String PROVIDER_NAME = "rule-based";
    public static final String MODEL_NAME = "skillsync-rule-based-v1";

    @Override
    public String getName() {
        return PROVIDER_NAME;
    }

    @Override
    public boolean isConfigured() {
        return true;
    }

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public AiResult generate(AiRequest request) {
        String prompt = request != null && request.getUserMessage() != null
                ? request.getUserMessage().toLowerCase(Locale.ROOT)
                : "";

        String guidance;
        if (prompt.contains("resume") || prompt.contains("cv") || prompt.contains("ats")) {
            guidance = "### Resume Improvement Checklist\n"
                    + "- Start each project bullet with a strong action verb and state the specific problem solved.\n"
                    + "- Mention the exact technologies used (e.g., Java 17, Spring Boot, MySQL, React, JWT) and measurable outcomes where real.\n"
                    + "- Keep formatting clean with standard section headings: Summary, Skills, Projects, Experience, Education.\n"
                    + "- Tailor keywords to the target role without claiming skills you cannot explain in an interview.";
        } else if (prompt.contains("interview") || prompt.contains("mock")) {
            guidance = "### Interview Preparation Approach\n"
                    + "- **Core fundamentals:** Review OOP, Collections (`HashMap` vs `ConcurrentHashMap`), exceptions, and JVM basics.\n"
                    + "- **Backend:** Practice explaining REST API design, Spring Security filter chains, JWT flow, and JPA relationships.\n"
                    + "- **Structure answers:** State the concept briefly, explain trade-offs, and walk through one example from your own project.\n"
                    + "- **Behavioral:** Use the STAR method (Situation, Task, Action, Result) for teamwork and debugging stories.";
        } else if (prompt.contains("sql") || prompt.contains("database") || prompt.contains("mysql")) {
            guidance = "### SQL & Database Study Checklist\n"
                    + "- Practice `INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING`, and subqueries on realistic schemas.\n"
                    + "- Understand primary/foreign keys, normalization (1NF–3NF), and when indexes speed up reads vs slow down writes.\n"
                    + "- Review ACID transactions and isolation levels before backend interviews.";
        } else if (prompt.contains("java") || prompt.contains("spring") || prompt.contains("backend")) {
            guidance = "### Java & Spring Boot Focus Areas\n"
                    + "- **Core Java:** OOP principles, Collections, Streams, `equals`/`hashCode`, and concurrency basics.\n"
                    + "- **Spring Boot:** Dependency injection, layered architecture (Controller → Service → Repository), DTOs, Bean Validation, and exception handling.\n"
                    + "- **Security & Testing:** Stateless JWT auth with `OncePerRequestFilter`, BCrypt hashing, and MockMvc integration tests.";
        } else if (prompt.contains("dsa") || prompt.contains("algorithm") || prompt.contains("coding")) {
            guidance = "### Coding Practice Strategy\n"
                    + "- Start with high-frequency patterns: Arrays/Hashing, Two Pointers, Sliding Window, Stack/Queue, Trees, and Graphs.\n"
                    + "- Always clarify edge cases and state time and space complexity before optimizing.\n"
                    + "- Re-solve missed problems after a few days without looking at the solution.";
        } else {
            guidance = "### Suggested Next Steps\n"
                    + "- Ask specifically about **Java/Spring Boot**, **SQL**, **resume bullets**, **DSA practice**, or **interview prep** for structured guidance.\n"
                    + "- Keep your SkillSync profile updated with your target domain and current skills so hosted AI providers can tailor answers once available.";
        }

        String content = "> **Offline / Rule-Based Fallback:** Live AI providers are currently unavailable or disabled, so this response uses SkillSync AI's built-in deterministic study guidance.\n\n"
                + guidance;

        return new AiResult(content, PROVIDER_NAME, MODEL_NAME, false, 0L);
    }
}

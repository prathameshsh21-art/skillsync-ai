package com.skillsync.backend.service;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Curated catalogue of real, established educational YouTube channels.
 * Only official channel URLs are included to avoid fabricating playlists or video IDs.
 * When no verified resource matches the requested skill, level, and language, callers must
 * explicitly inform the user and offer English (or another available language) as an alternative.
 */
@Component
public class LearningResourceCatalogue {

    public static final class ResourceEntry {
        private final String channelName;
        private final String url;
        private final String language;
        private final List<String> levels; // BEGINNER, INTERMEDIATE, ADVANCED
        private final List<String> skillKeywords;
        private final String topicsCovered;
        private final String whySuitable;

        public ResourceEntry(String channelName,
                             String url,
                             String language,
                             List<String> levels,
                             List<String> skillKeywords,
                             String topicsCovered,
                             String whySuitable) {
            this.channelName = channelName;
            this.url = url;
            this.language = language;
            this.levels = levels;
            this.skillKeywords = skillKeywords;
            this.topicsCovered = topicsCovered;
            this.whySuitable = whySuitable;
        }

        public String getChannelName() {
            return channelName;
        }

        public String getUrl() {
            return url;
        }

        public String getLanguage() {
            return language;
        }

        public List<String> getLevels() {
            return levels;
        }

        public List<String> getSkillKeywords() {
            return skillKeywords;
        }

        public String getTopicsCovered() {
            return topicsCovered;
        }

        public String getWhySuitable() {
            return whySuitable;
        }
    }

    private static final List<ResourceEntry> CATALOGUE = List.of(
            // --- Java ---
            new ResourceEntry(
                    "Telusko",
                    "https://www.youtube.com/@Telusko",
                    "English",
                    List.of("BEGINNER", "INTERMEDIATE", "ADVANCED"),
                    List.of("java", "spring", "spring boot", "hibernate", "jdbc", "microservices"),
                    "Core Java, OOP, Collections, Spring Boot, REST APIs, and Microservices",
                    "Clear step-by-step explanations tailored for Java developers from fundamentals to Spring Boot backend engineering."
            ),
            new ResourceEntry(
                    "Amigoscode",
                    "https://www.youtube.com/@amigoscode",
                    "English",
                    List.of("INTERMEDIATE", "ADVANCED"),
                    List.of("java", "spring", "spring boot", "spring security", "docker", "microservices", "junit"),
                    "Spring Boot architecture, Spring Security, JWT, Docker for Java apps, and testing",
                    "Practical, production-style tutorials focused specifically on modern Java backend engineering."
            ),
            new ResourceEntry(
                    "Kunal Kushwaha",
                    "https://www.youtube.com/@KunalKushwaha",
                    "English",
                    List.of("BEGINNER", "INTERMEDIATE"),
                    List.of("java", "dsa", "algorithms", "data structures", "git", "github", "docker", "kubernetes"),
                    "Java + DSA fundamentals, Git/GitHub, Docker, and Kubernetes basics",
                    "Structured, beginner-friendly conceptual teaching with hands-on open-source and DevOps context."
            ),
            new ResourceEntry(
                    "CodeWithHarry",
                    "https://www.youtube.com/@CodeWithHarry",
                    "Hindi",
                    List.of("BEGINNER", "INTERMEDIATE"),
                    List.of("java", "python", "javascript", "react", "sql", "mysql", "html", "css", "dsa", "c++"),
                    "Programming fundamentals in Hindi including Java, Python, JavaScript, React, and SQL",
                    "Beginner-friendly, structured tutorials delivered in Hindi with clear practical examples."
            ),
            new ResourceEntry(
                    "Apna College",
                    "https://www.youtube.com/@ApnaCollegeOfficial",
                    "Hindi",
                    List.of("BEGINNER", "INTERMEDIATE"),
                    List.of("java", "dsa", "algorithms", "data structures", "sql", "dbms", "python", "javascript", "html", "css"),
                    "Java programming, Data Structures & Algorithms, DBMS/SQL, and placement prep in Hindi",
                    "Widely used Hindi channel for building core CS and programming fundamentals systematically."
            ),
            new ResourceEntry(
                    "Engineering Digest",
                    "https://www.youtube.com/@EngineeringDigest",
                    "Hindi",
                    List.of("INTERMEDIATE", "ADVANCED"),
                    List.of("java", "spring", "spring boot", "spring security", "redis", "kafka", "docker", "microservices"),
                    "Spring Boot, Spring Security, REST APIs, Redis, Kafka, and backend architecture in Hindi",
                    "Focused Hindi backend engineering explanations ideal for moving past core Java basics."
            ),
            new ResourceEntry(
                    "TechWorld with Nana",
                    "https://www.youtube.com/@TechWorldwithNana",
                    "English",
                    List.of("BEGINNER", "INTERMEDIATE", "ADVANCED"),
                    List.of("docker", "kubernetes", "ci/cd", "devops", "linux", "terraform", "jenkins", "git"),
                    "Docker containers, Docker Compose, Kubernetes, CI/CD pipelines, and DevOps concepts",
                    "Visual, architecture-first explanations that make containerization and DevOps easy to grasp."
            ),
            new ResourceEntry(
                    "freeCodeCamp.org",
                    "https://www.youtube.com/@freecodecamp",
                    "English",
                    List.of("BEGINNER", "INTERMEDIATE", "ADVANCED"),
                    List.of("java", "python", "javascript", "typescript", "react", "node", "sql", "mysql", "postgresql",
                            "docker", "kubernetes", "aws", "cloud", "git", "linux", "system design", "machine learning", "ai", "dsa"),
                    "Full-length structured courses across backend, frontend, databases, DevOps, cloud, and ML",
                    "Comprehensive, ad-light courses created by experienced instructors covering real projects."
            ),
            new ResourceEntry(
                    "Traversy Media",
                    "https://www.youtube.com/@TraversyMedia",
                    "English",
                    List.of("BEGINNER", "INTERMEDIATE"),
                    List.of("javascript", "typescript", "react", "node", "express", "html", "css", "rest", "api", "next.js", "tailwind"),
                    "Modern web development, React, JavaScript, Node.js, and full-stack project builds",
                    "Hands-on, project-driven walkthroughs suited for practical web and API development."
            ),
            new ResourceEntry(
                    "Bro Code",
                    "https://www.youtube.com/@BroCodez",
                    "English",
                    List.of("BEGINNER"),
                    List.of("java", "python", "javascript", "c++", "sql", "mysql", "react", "html", "css"),
                    "Concise beginner tutorials for Java, Python, SQL, JavaScript, and React",
                    "Fast-paced, example-first introductions great for completely new learners."
            ),
            new ResourceEntry(
                    "Java Brains",
                    "https://www.youtube.com/@Java.Brains",
                    "English",
                    List.of("INTERMEDIATE", "ADVANCED"),
                    List.of("java", "spring", "spring boot", "spring security", "microservices", "jwt", "kafka", "rest"),
                    "Spring Boot, Spring Security, Microservices, and core Java deep dives",
                    "Strong conceptual depth for intermediate and advanced Java backend engineers."
            ),
            new ResourceEntry(
                    "ByteByteGo",
                    "https://www.youtube.com/@ByteByteGo",
                    "English",
                    List.of("INTERMEDIATE", "ADVANCED"),
                    List.of("system design", "microservices", "redis", "kafka", "database", "sql", "caching", "api", "docker"),
                    "System design, scaling, caching, message queues, and distributed backend concepts",
                    "High-clarity visual explanations of architecture trade-offs for backend roles."
            )
    );

    public List<ResourceEntry> findResources(String skill, String proficiency, String language) {
        if (skill == null || skill.isBlank() || language == null || language.isBlank()) {
            return List.of();
        }
        String normalizedSkill = skill.trim().toLowerCase(Locale.ROOT);
        String normalizedLang = language.trim().toLowerCase(Locale.ROOT);
        String normalizedLevel = proficiency != null && !proficiency.isBlank()
                ? proficiency.trim().toUpperCase(Locale.ROOT)
                : "BEGINNER";

        List<ResourceEntry> matches = new ArrayList<>();
        for (ResourceEntry entry : CATALOGUE) {
            if (!entry.getLanguage().toLowerCase(Locale.ROOT).equals(normalizedLang)) {
                continue;
            }
            if (!entry.getLevels().contains(normalizedLevel)) {
                continue;
            }
            boolean skillMatched = entry.getSkillKeywords().stream()
                    .anyMatch(kw -> normalizedSkill.contains(kw) || kw.contains(normalizedSkill));
            if (skillMatched) {
                matches.add(entry);
            }
        }
        return matches;
    }

    public List<String> findAvailableLanguages(String skill, String proficiency) {
        if (skill == null || skill.isBlank()) {
            return List.of("English");
        }
        String normalizedSkill = skill.trim().toLowerCase(Locale.ROOT);
        String normalizedLevel = proficiency != null && !proficiency.isBlank()
                ? proficiency.trim().toUpperCase(Locale.ROOT)
                : "BEGINNER";

        Set<String> langs = new LinkedHashSet<>();
        for (ResourceEntry entry : CATALOGUE) {
            if (!entry.getLevels().contains(normalizedLevel)) {
                continue;
            }
            boolean skillMatched = entry.getSkillKeywords().stream()
                    .anyMatch(kw -> normalizedSkill.contains(kw) || kw.contains(normalizedSkill));
            if (skillMatched) {
                langs.add(entry.getLanguage());
            }
        }
        if (langs.isEmpty()) {
            langs.add("English");
        }
        return new ArrayList<>(langs);
    }

    public String formatResourcesMarkdown(List<ResourceEntry> resources) {
        StringBuilder sb = new StringBuilder();
        for (ResourceEntry r : resources) {
            sb.append("- **[").append(r.getChannelName()).append("](").append(r.getUrl()).append(")**\n");
            sb.append("  - Language: ").append(r.getLanguage()).append(" | Suitable for: ")
                    .append(String.join(", ", r.getLevels())).append('\n');
            sb.append("  - Topics covered: ").append(r.getTopicsCovered()).append('\n');
            sb.append("  - Why it fits: ").append(r.getWhySuitable()).append('\n');
        }
        return sb.toString().trim();
    }
}

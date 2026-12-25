package com.skillsync.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import javax.sql.DataSource;
import java.sql.Connection;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
class BackendApplicationTests {

	@Autowired
	private DataSource dataSource;

	@Test
	void contextLoads() {
	}

	@Test
	void usesIsolatedTestDatabaseNotMySqlSkillsync() throws Exception {
		try (Connection connection = dataSource.getConnection()) {
			String url = connection.getMetaData().getURL();
			assertTrue(url.startsWith("jdbc:h2:mem:skillsync_test"),
					"Automated tests must use isolated H2 in-memory DB, got: " + url);
			assertFalse(url.toLowerCase().contains("mysql"),
					"Automated tests must never connect to MySQL, got: " + url);
		}
	}

}

package com.repmate.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:context;MODE=PostgreSQL",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.jwt.secret=test-only-secret-test-only-secret-test-only-secret-test-only-secret"
})
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}

package com.teamforge.project;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectMessageRepository extends JpaRepository<ProjectMessage, Long> {
    List<ProjectMessage> findByProjectIdOrderByCreatedAtAscIdAsc(Long projectId);
}

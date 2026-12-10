package com.teamforge.project;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    @Query("""
        select distinct p from Project p left join p.skills skill
        where :query is null
           or lower(p.title) like lower(concat('%', :query, '%'))
           or lower(coalesce(p.description, '')) like lower(concat('%', :query, '%'))
           or lower(skill.name) like lower(concat('%', :query, '%'))
        order by p.id desc
        """)
    List<Project> search(@Param("query") String query);
}

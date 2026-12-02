import pythonIcon from "../assets/skills/python.webp";
import sqlIcon from "../assets/skills/sql.webp";
import elixirIcon from "../assets/skills/elixir.webp";
import typescriptIcon from "../assets/skills/typescript.webp";
import javascriptIcon from "../assets/skills/javascript.webp";
import javaIcon from "../assets/skills/java.webp";
import cppIcon from "../assets/skills/cpp.webp";
import cIcon from "../assets/skills/c.webp";
import phpIcon from "../assets/skills/php.webp";
import perlIcon from "../assets/skills/perl.webp";

import reactIcon from "../assets/skills/react.webp";
import flaskIcon from "../assets/skills/flask.webp";
import graphqlIcon from "../assets/skills/graphql.webp";
import postgresqlIcon from "../assets/skills/postgresql.webp";
import fastapiIcon from "../assets/skills/fastapi.webp";
import phoenixIcon from "../assets/skills/phoenix.webp";
import redisIcon from "../assets/skills/redis.webp";
import kafkaIcon from "../assets/skills/kafka.webp";
import nodejsIcon from "../assets/skills/nodejs.webp";
import seleniumIcon from "../assets/skills/selenium.webp";
import tensorflowIcon from "../assets/skills/tensorflow.webp";

import dockerIcon from "../assets/skills/docker.webp";
import kubernetesIcon from "../assets/skills/kubernetes.webp";
import awsIcon from "../assets/skills/aws.webp";
import gitIcon from "../assets/skills/git.webp";
import githubIcon from "../assets/skills/github.webp";
import argocdIcon from "../assets/skills/argocd.webp";
import circleciIcon from "../assets/skills/circleci.webp";
import datadogIcon from "../assets/skills/datadog.webp";
import bugsnagIcon from "../assets/skills/bugsnag.webp";
import launchdarklyIcon from "../assets/skills/launchdarkly.webp";
import linuxIcon from "../assets/skills/linux.webp";
import nginxIcon from "../assets/skills/nginx.webp";
import claudeIcon from "../assets/skills/claude.webp";
import oracleIcon from "../assets/skills/oracle.webp";
import jiraIcon from "../assets/skills/jira.webp";
import postmanIcon from "../assets/skills/postman.webp"

export interface Skill {
  name: string;
  icon: string;
}

export interface SkillCategory {
  category: string;
  skills: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    category: "Programming Languages",
    skills: [
      { name: "Python", icon: pythonIcon },
      { name: "SQL", icon: sqlIcon },
      { name: "Elixir", icon: elixirIcon },
      { name: "TypeScript", icon: typescriptIcon },
      { name: "JavaScript", icon: javascriptIcon },
      { name: "Java", icon: javaIcon },
      { name: "C++", icon: cppIcon },
      { name: "C", icon: cIcon },
      { name: "PHP", icon: phpIcon },
      { name: "Perl", icon: perlIcon },
    ],
  },
  {
    category: "Technologies",
    skills: [
      { name: "React", icon: reactIcon },
      { name: "Flask", icon: flaskIcon },
      { name: "GraphQL", icon: graphqlIcon },
      { name: "PostgreSQL", icon: postgresqlIcon },
      { name: "FastAPI", icon: fastapiIcon },
      { name: "Phoenix", icon: phoenixIcon },
      { name: "Redis", icon: redisIcon },
      { name: "Kafka", icon: kafkaIcon },
      { name: "Node.js", icon: nodejsIcon },
      { name: "Selenium", icon: seleniumIcon },
      { name: "TensorFlow", icon: tensorflowIcon },
    ],
  },
  {
    category: "Tools",
    skills: [
      { name: "Docker", icon: dockerIcon },
      { name: "Kubernetes", icon: kubernetesIcon },
      { name: "AWS", icon: awsIcon },
      { name: "Git", icon: gitIcon },
      { name: "GitHub", icon: githubIcon },
      { name: "ArgoCD", icon: argocdIcon },
      { name: "CircleCI", icon: circleciIcon },
      { name: "Datadog", icon: datadogIcon },
      { name: "Bugsnag", icon: bugsnagIcon },
      { name: "Postman", icon: postmanIcon },
      { name: "LaunchDarkly", icon: launchdarklyIcon },
      { name: "Linux", icon: linuxIcon },
      { name: "Nginx", icon: nginxIcon },
      { name: "Claude Code", icon: claudeIcon },
      { name: "Oracle", icon: oracleIcon },
      { name: "Jira", icon: jiraIcon },
    ],
  },
];
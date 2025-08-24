# Development Guidelines

## 🛠️ FluffWalks Development Standards

This document outlines the coding standards, best practices, and contribution guidelines for the FluffWalks project.

## 📋 Table of Contents

1. [Code Style & Standards](#code-style--standards)
2. [Project Structure](#project-structure)
3. [Git Workflow](#git-workflow)
4. [Testing Guidelines](#testing-guidelines)
5. [Documentation Standards](#documentation-standards)
6. [Performance Guidelines](#performance-guidelines)
7. [Security Guidelines](#security-guidelines)
8. [Contributing Process](#contributing-process)

## 🎨 Code Style & Standards

### React Native (Frontend)

#### Component Structure
```typescript
// ✅ Good: Proper component structure
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ComponentProps {
  title: string;
  onPress: () => void;
}

const Component: React.FC<ComponentProps> = ({ title, onPress }) => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Component initialization
  }, []);

  const handlePress = () => {
    setIsLoading(true);
    onPress();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
});

export default Component;
```

#### Naming Conventions
- **Components**: PascalCase (e.g., `UserProfile`, `PetCard`)
- **Files**: PascalCase (e.g., `UserProfile.tsx`, `PetCard.tsx`)
- **Functions**: camelCase (e.g., `handleSubmit`, `fetchUserData`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`, `MAX_RETRY_COUNT`)
- **Types/Interfaces**: PascalCase (e.g., `UserProfile`, `ApiResponse`)

#### State Management
```typescript
// ✅ Good: Proper state management
const [formData, setFormData] = useState({
  email: '',
  password: '',
});

const handleInputChange = (field: string, value: string) => {
  setFormData(prev => ({ ...prev, [field]: value }));
};

// ❌ Bad: Direct state mutation
formData.email = value; // Don't do this
```

### Java (Backend)

#### Class Structure
```java
// ✅ Good: Proper class structure
@RestController
@RequestMapping("/api/users")
@Slf4j
public class UserController {
    
    private final UserService userService;
    
    public UserController(UserService userService) {
        this.userService = userService;
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        log.info("Fetching user with id: {}", id);
        return userService.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}
```

#### Naming Conventions
- **Classes**: PascalCase (e.g., `UserController`, `PetService`)
- **Methods**: camelCase (e.g., `getUserById`, `createPet`)
- **Variables**: camelCase (e.g., `userName`, `petCount`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`, `DEFAULT_TIMEOUT`)
- **Packages**: lowercase (e.g., `com.fluffwalks.users`)

#### Exception Handling
```java
// ✅ Good: Proper exception handling
@ExceptionHandler(UserNotFoundException.class)
public ResponseEntity<ErrorResponse> handleUserNotFound(UserNotFoundException ex) {
    log.error("User not found: {}", ex.getMessage());
    ErrorResponse error = new ErrorResponse(
        "User not found",
        ex.getMessage(),
        LocalDateTime.now()
    );
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
}
```

## 🏗️ Project Structure

### Frontend Structure
```
FluffWalksMobile/
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── ui/              # Basic UI components
│   │   ├── forms/            # Form components
│   │   └── layout/           # Layout components
│   ├── screens/              # Screen components
│   ├── navigation/           # Navigation configuration
│   ├── services/             # API and external services
│   ├── hooks/                # Custom React hooks
│   ├── utils/                # Utility functions
│   ├── types/                # TypeScript type definitions
│   ├── constants/            # Application constants
│   └── styles/               # Global styles and themes
├── assets/                   # Images, fonts, animations
├── __tests__/                # Test files
└── docs/                     # Documentation
```

### Backend Structure
```
fluffwalks-backend/
├── src/main/java/
│   └── com/fluffwalks/backend/
│       ├── config/           # Configuration classes
│       ├── features/         # Feature modules
│       │   ├── users/        # User management
│       │   ├── pets/         # Pet management
│       │   ├── walks/        # Walk management
│       │   └── payments/     # Payment processing
│       ├── security/         # Security components
│       ├── shared/           # Shared utilities
│       └── FluffWalksBackendApplication.java
├── src/main/resources/       # Configuration files
├── src/test/                 # Test files
└── docs/                     # Documentation
```

## 🔄 Git Workflow

### Branch Naming Convention
```
feature/feature-name          # New features
bugfix/bug-description        # Bug fixes
hotfix/urgent-fix            # Critical fixes
refactor/component-name       # Code refactoring
docs/documentation-update     # Documentation updates
```

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

#### Types
- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes
- **refactor**: Code refactoring
- **test**: Test additions/changes
- **chore**: Maintenance tasks

#### Examples
```
feat(auth): implement JWT authentication

- Add JWT token generation
- Implement token validation middleware
- Add refresh token functionality

Closes #123
```

### Pull Request Process
1. **Create Feature Branch**: `git checkout -b feature/feature-name`
2. **Make Changes**: Implement feature with proper commits
3. **Push Branch**: `git push origin feature/feature-name`
4. **Create PR**: Submit pull request with description
5. **Code Review**: Address review comments
6. **Merge**: Merge after approval

## 🧪 Testing Guidelines

### Frontend Testing
```typescript
// ✅ Good: Comprehensive component testing
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Component from '../Component';

describe('Component', () => {
  it('renders correctly', () => {
    const { getByText } = render(<Component title="Test" onPress={jest.fn()} />);
    expect(getByText('Test')).toBeTruthy();
  });

  it('handles press events', async () => {
    const onPress = jest.fn();
    const { getByText } = render(<Component title="Test" onPress={onPress} />);
    
    fireEvent.press(getByText('Test'));
    expect(onPress).toHaveBeenCalled();
  });
});
```

### Backend Testing
```java
// ✅ Good: Comprehensive service testing
@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    
    @Mock
    private UserRepository userRepository;
    
    @InjectMocks
    private UserService userService;
    
    @Test
    void shouldReturnUser_whenValidIdProvided() {
        // Given
        Long userId = 1L;
        User expectedUser = new User();
        when(userRepository.findById(userId)).thenReturn(Optional.of(expectedUser));
        
        // When
        Optional<User> result = userService.findById(userId);
        
        // Then
        assertThat(result).isPresent();
        assertThat(result.get()).isEqualTo(expectedUser);
        verify(userRepository).findById(userId);
    }
}
```

### Testing Standards
- **Coverage**: Minimum 80% code coverage
- **Unit Tests**: Test individual components/functions
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test complete user journeys
- **Mocking**: Use mocks for external dependencies

## 📚 Documentation Standards

### Code Documentation
```typescript
/**
 * User authentication component that handles login and registration
 * @param props - Component properties
 * @param props.onAuthSuccess - Callback when authentication succeeds
 * @param props.selectedRole - User's selected role (owner/walker)
 * @returns Rendered authentication component
 */
const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess, selectedRole }) => {
  // Component implementation
};
```

```java
/**
 * Service for managing user operations including CRUD operations
 * and business logic validation.
 * 
 * @author FluffWalks Team
 * @version 1.0
 * @since 2024-12-19
 */
@Service
@Slf4j
public class UserService {
    
    /**
     * Retrieves a user by their unique identifier.
     * 
     * @param id the user's unique identifier
     * @return Optional containing the user if found, empty otherwise
     * @throws IllegalArgumentException if id is null or negative
     */
    public Optional<User> findById(Long id) {
        // Implementation
    }
}
```

### README Requirements
- **Project Overview**: Clear description and purpose
- **Setup Instructions**: Step-by-step installation guide
- **Usage Examples**: How to use the application
- **API Documentation**: Endpoint descriptions
- **Contributing Guidelines**: How to contribute
- **License Information**: Project license details

## ⚡ Performance Guidelines

### Frontend Performance
- **Lazy Loading**: Implement component lazy loading
- **Image Optimization**: Use appropriate image formats and sizes
- **Bundle Optimization**: Minimize bundle size
- **Memory Management**: Proper cleanup in useEffect
- **Debouncing**: Implement debouncing for user inputs

### Backend Performance
- **Database Optimization**: Use proper indexes and queries
- **Caching**: Implement Redis caching for frequently accessed data
- **Connection Pooling**: Optimize database connections
- **Async Processing**: Use async operations for I/O operations
- **Response Compression**: Enable gzip compression

### Performance Metrics
- **App Launch Time**: < 3 seconds
- **API Response Time**: < 500ms
- **Screen Transitions**: < 200ms
- **Memory Usage**: < 100MB
- **Battery Impact**: Minimal

## 🔒 Security Guidelines

### Frontend Security
- **Input Validation**: Validate all user inputs
- **Secure Storage**: Use secure storage for sensitive data
- **HTTPS Only**: Ensure all API calls use HTTPS
- **Token Management**: Secure JWT token handling
- **XSS Prevention**: Sanitize user-generated content

### Backend Security
- **Input Validation**: Validate all incoming requests
- **SQL Injection Prevention**: Use parameterized queries
- **Authentication**: Implement proper JWT authentication
- **Authorization**: Role-based access control
- **Rate Limiting**: Prevent API abuse
- **CORS Configuration**: Proper CORS setup

### Security Checklist
- [ ] Input validation implemented
- [ ] Authentication required for protected endpoints
- [ ] HTTPS enforced in production
- [ ] Sensitive data encrypted
- [ ] Rate limiting configured
- [ ] Security headers set
- [ ] Regular security audits

## 🤝 Contributing Process

### Before Contributing
1. **Read Documentation**: Understand project structure and guidelines
2. **Check Issues**: Look for existing issues or feature requests
3. **Discuss Changes**: Open issue to discuss major changes
4. **Fork Repository**: Create your own fork

### Development Process
1. **Create Branch**: Use appropriate branch naming
2. **Write Code**: Follow coding standards
3. **Write Tests**: Ensure adequate test coverage
4. **Update Documentation**: Update relevant documentation
5. **Test Locally**: Verify everything works locally

### Code Review Process
1. **Submit PR**: Create pull request with description
2. **CI Checks**: Ensure all CI checks pass
3. **Code Review**: Address review comments
4. **Final Approval**: Get approval from maintainers
5. **Merge**: Merge after approval

### Review Checklist
- [ ] Code follows style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No security vulnerabilities
- [ ] Performance considerations addressed
- [ ] Error handling implemented

## 📋 Code Review Template

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No console.log statements
- [ ] No hardcoded values
```

### Review Comment Template
```markdown
## Issue
Description of the issue

## Suggestion
How to fix or improve

## Example
```code
// Suggested code
```

## Priority
- [ ] High (blocking merge)
- [ ] Medium (should be addressed)
- [ ] Low (nice to have)
```

## 🚨 Common Issues & Solutions

### Frontend Issues
- **Memory Leaks**: Ensure proper cleanup in useEffect
- **Performance**: Use React.memo and useMemo appropriately
- **State Management**: Avoid prop drilling, use Context API
- **Navigation**: Implement proper navigation structure

### Backend Issues
- **Database Connections**: Use connection pooling
- **Exception Handling**: Implement global exception handlers
- **Validation**: Use Bean Validation annotations
- **Logging**: Implement structured logging

## 📚 Additional Resources

### Frontend Resources
- [React Native Documentation](https://reactnative.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)

### Backend Resources
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security Reference](https://docs.spring.io/spring-security/site/docs/current/reference/html5/)
- [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/)

### General Resources
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)

---

**Next Steps**: After reviewing the development guidelines, you're ready to contribute to the FluffWalks project! Start by setting up your development environment and exploring the existing codebase.

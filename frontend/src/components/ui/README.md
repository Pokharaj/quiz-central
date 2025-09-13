# Quiz Central UI Components

A comprehensive collection of ready-to-use React + Tailwind components with TypeScript interfaces, specifically designed for the Quiz Central application.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Basic Components](#basic-components)
3. [Advanced Form Components](#advanced-form-components)
4. [Navigation Components](#navigation-components)
5. [Data Display Components](#data-display-components)
6. [Feedback Components](#feedback-components)
7. [Quiz-Specific Components](#quiz-specific-components)
8. [Styling and Theming](#styling-and-theming)
9. [TypeScript Support](#typescript-support)

## Getting Started

All components are pre-configured to work with your existing Tailwind setup and user role context.

```tsx
import { Button, Card, MultiSelect, QuizTimer } from './components/ui';
```

### Prerequisites

- React 19.1.1+
- TypeScript 4.9.5+
- Tailwind CSS 3.4.17+
- Framer Motion 12.23.12+ (for animations)

## Basic Components

### Button
Flexible button component with role-aware theming and multiple variants.

```tsx
import { Button, IconButton } from './components/ui';
import { PlusIcon } from '@heroicons/react/24/outline';

// Basic usage
<Button variant="primary" onClick={() => console.log('clicked')}>
  Submit Quiz
</Button>

// With icons and loading state
<Button 
  variant="success" 
  size="lg"
  loading={isSubmitting}
  leftIcon={<PlusIcon className="w-4 h-4" />}
>
  Create New Quiz
</Button>

// Icon-only button
<IconButton 
  icon={<PlusIcon className="w-4 h-4" />}
  aria-label="Add question"
  variant="ghost"
/>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'warning' | 'danger'
- `size`: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
- `loading`: boolean
- `leftIcon`, `rightIcon`: React.ReactNode
- `fullWidth`: boolean

### Card
Versatile container component with multiple variants and sub-components.

```tsx
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './components/ui';

<Card variant="elevated" size="lg">
  <CardHeader>
    <CardTitle>Quiz Statistics</CardTitle>
  </CardHeader>
  <CardContent>
    <p>Your quiz performance overview</p>
  </CardContent>
  <CardFooter>
    <Button variant="primary">View Details</Button>
  </CardFooter>
</Card>
```

**Props:**
- `variant`: 'default' | 'elevated' | 'interactive' | 'success' | 'warning' | 'danger' | 'glass'
- `size`: 'sm' | 'md' | 'lg' | 'xl'
- `onClick`: () => void (makes card clickable)

## Advanced Form Components

### MultiSelect
Advanced multi-selection dropdown with search and validation.

```tsx
import { MultiSelect } from './components/ui';
import type { MultiSelectOption } from './components/ui';

const options: MultiSelectOption[] = [
  { value: 'js', label: 'JavaScript', description: 'Programming language' },
  { value: 'react', label: 'React', description: 'Frontend framework' },
  { value: 'node', label: 'Node.js', disabled: true }
];

const [selectedTags, setSelectedTags] = useState<string[]>([]);

<MultiSelect
  options={options}
  value={selectedTags}
  onChange={setSelectedTags}
  placeholder="Select technologies..."
  searchable
  maxSelections={3}
  label="Quiz Tags"
  required
/>
```

### DatePicker
Accessible date picker with calendar interface.

```tsx
import { DatePicker } from './components/ui';

const [dueDate, setDueDate] = useState<Date | undefined>();

<DatePicker
  value={dueDate}
  onChange={setDueDate}
  placeholder="Select due date"
  minDate={new Date()}
  label="Quiz Due Date"
  required
/>
```

### FileUpload
Drag-and-drop file upload with progress and validation.

```tsx
import { FileUpload } from './components/ui';

const [files, setFiles] = useState<File[]>([]);

<FileUpload
  accept=".pdf,.doc,.docx"
  multiple
  maxSize={10} // MB
  onFileSelect={setFiles}
  value={files}
  label="Upload Quiz Materials"
  dropzoneText="Drop your files here or click to browse"
/>
```

### Form Validation Hook
Comprehensive form validation with TypeScript support.

```tsx
import { useFormValidation } from './components/ui';
import type { ValidationRule } from './components/ui';

interface QuizForm {
  title: string;
  description: string;
  duration: number;
}

const validationRules: Record<keyof QuizForm, ValidationRule> = {
  title: { 
    required: true, 
    minLength: 3,
    maxLength: 100
  },
  description: { 
    required: true,
    custom: (value) => value.length < 10 ? 'Too short' : null
  },
  duration: { required: true }
};

const {
  values,
  errors,
  setValue,
  validateAll,
  isValid
} = useFormValidation<QuizForm>(
  { title: '', description: '', duration: 30 },
  validationRules
);
```

## Navigation Components

### Sidebar
Collapsible sidebar with nested navigation and badges.

```tsx
import { Sidebar } from './components/ui';
import type { SidebarItem } from './components/ui';

const navItems: SidebarItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <HomeIcon className="w-5 h-5" />,
    active: true,
    onClick: () => navigate('/dashboard')
  },
  {
    id: 'quizzes',
    label: 'Quizzes',
    icon: <QuestionMarkCircleIcon className="w-5 h-5" />,
    badge: 12,
    children: [
      { id: 'create', label: 'Create Quiz', onClick: () => navigate('/create') },
      { id: 'drafts', label: 'Drafts', badge: '3' }
    ]
  }
];

<Sidebar
  items={navItems}
  collapsed={sidebarCollapsed}
  onCollapseChange={setSidebarCollapsed}
  header={<div className="font-bold">Quiz Central</div>}
/>
```

### Tabs
Flexible tab component with multiple variants.

```tsx
import { Tabs } from './components/ui';
import type { TabItem } from './components/ui';

const tabs: TabItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <ChartBarIcon className="w-4 h-4" />,
    content: <div>Overview content</div>
  },
  {
    id: 'questions',
    label: 'Questions',
    badge: 15,
    content: <div>Questions content</div>
  }
];

<Tabs
  items={tabs}
  activeTab={activeTab}
  onTabChange={setActiveTab}
  variant="pills"
  size="lg"
/>
```

### Pagination
Complete pagination component with customizable controls.

```tsx
import { Pagination } from './components/ui';

<Pagination
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={setCurrentPage}
  showFirstLast
  siblingCount={2}
/>
```

## Data Display Components

### Table
Sortable, responsive table with TypeScript generics.

```tsx
import { Table } from './components/ui';
import type { TableColumn } from './components/ui';

interface QuizData {
  id: string;
  title: string;
  score: number;
  date: string;
}

const columns: TableColumn<QuizData>[] = [
  {
    key: 'title',
    title: 'Quiz Title',
    sortable: true
  },
  {
    key: 'score',
    title: 'Score',
    align: 'center',
    render: (value: number) => (
      <Badge variant={value >= 70 ? 'success' : 'danger'}>
        {value}%
      </Badge>
    )
  },
  {
    key: 'date',
    title: 'Date',
    render: (value: string) => new Date(value).toLocaleDateString()
  }
];

<Table
  columns={columns}
  data={quizData}
  sortable
  onRowClick={(row) => navigate(`/quiz/${row.id}`)}
  loading={isLoading}
/>
```

### StatCard
Statistics display card with trend indicators.

```tsx
import { StatCard } from './components/ui';
import { UsersIcon } from '@heroicons/react/24/outline';

<StatCard
  title="Total Students"
  value={1247}
  change={{ value: 12.5, type: 'increase', label: 'from last month' }}
  icon={<UsersIcon className="w-6 h-6 text-primary-500" />}
  onClick={() => navigate('/students')}
/>
```

### Timeline
Activity timeline with different event types.

```tsx
import { Timeline } from './components/ui';
import type { TimelineItem } from './components/ui';

const events: TimelineItem[] = [
  {
    id: '1',
    title: 'Quiz Submitted',
    description: 'Student completed JavaScript Basics quiz',
    timestamp: new Date(),
    type: 'success'
  },
  {
    id: '2',
    title: 'Low Score Alert',
    description: 'Score below 60% threshold',
    timestamp: new Date(Date.now() - 3600000),
    type: 'warning'
  }
];

<Timeline items={events} />
```

## Feedback Components

### Modal
Flexible modal system with various configurations.

```tsx
import { Modal, ModalHeader, ModalFooter, Button } from './components/ui';

<Modal
  isOpen={modalOpen}
  onClose={() => setModalOpen(false)}
  title="Confirm Delete"
  size="md"
>
  <p>Are you sure you want to delete this quiz?</p>
  
  <ModalFooter>
    <Button variant="secondary" onClick={() => setModalOpen(false)}>
      Cancel
    </Button>
    <Button variant="danger" onClick={handleDelete}>
      Delete
    </Button>
  </ModalFooter>
</Modal>
```

### Toast System
Global toast notifications with context provider.

```tsx
import { ToastProvider, useToast } from './components/ui';

// Wrap your app
<ToastProvider position="top-right">
  <App />
</ToastProvider>

// In components
function MyComponent() {
  const { addToast } = useToast();
  
  const showSuccess = () => {
    addToast({
      variant: 'success',
      title: 'Success!',
      message: 'Quiz created successfully',
      duration: 5000
    });
  };
}
```

### Loading States
Multiple loading components for different scenarios.

```tsx
import { LoadingSpinner, LoadingOverlay, Skeleton } from './components/ui';

// Spinner
<LoadingSpinner size="lg" color="primary" />

// Overlay
<LoadingOverlay isLoading={isSubmitting} text="Submitting quiz...">
  <QuizForm />
</LoadingOverlay>

// Skeleton placeholders
<div className="space-y-4">
  <Skeleton variant="text" width="60%" />
  <Skeleton variant="rectangular" width="100%" height={200} />
</div>
```

## Quiz-Specific Components

### QuizTimer
Countdown timer with multiple display variants.

```tsx
import { QuizTimer } from './components/ui';

<QuizTimer
  totalTime={1800} // 30 minutes in seconds
  onTimeUp={() => submitQuiz()}
  onTimeUpdate={(remaining) => setTimeLeft(remaining)}
  variant="default"
  warningThreshold={300} // 5 minutes
  showProgress
/>
```

### QuestionDisplay
Comprehensive question renderer supporting multiple question types.

```tsx
import { QuestionDisplay } from './components/ui';

const question = {
  id: 'q1',
  text: 'What is the capital of France?',
  type: 'multiple-choice' as const,
  options: ['London', 'Berlin', 'Paris', 'Madrid'],
  correctAnswer: 2,
  explanation: 'Paris is the capital and largest city of France.',
  points: 10,
  difficulty: 'easy' as const
};

<QuestionDisplay
  question={question}
  questionNumber={1}
  totalQuestions={10}
  selectedAnswer={selectedAnswer}
  onAnswerChange={setSelectedAnswer}
  showExplanation={showResults}
/>
```

### QuizResults
Complete results display with performance analytics.

```tsx
import { QuizResults } from './components/ui';

<QuizResults
  score={85}
  totalQuestions={10}
  percentage={85}
  timeTaken={1200} // seconds
  passingScore={70}
  results={questionResults}
  onReviewAnswers={() => setShowReview(true)}
  onRetakeQuiz={() => restartQuiz()}
/>
```

## Styling and Theming

### Role-Aware Colors
Components automatically adapt to user roles (student/recruiter):

```css
/* CSS custom properties are dynamically set based on role */
--color-primary-500: /* Blue for recruiters, Purple for students */
```

### Dark Theme
All components are designed for the dark theme:

- Background: `bg-dark-800`, `bg-dark-900`
- Borders: `border-dark-600`, `border-dark-700`
- Text: `text-gray-100`, `text-gray-300`

### Custom Animations
Built-in animations using Tailwind classes:

```tsx
// Components use these predefined animations
className="animate-fade-in animate-slide-up animate-scale-in"
```

## TypeScript Support

### Strict Type Safety
All components are fully typed with strict TypeScript:

```tsx
// Generic table component
<Table<User>
  columns={userColumns}
  data={userData}
  onRowClick={(user: User) => editUser(user)}
/>

// Form validation with typed schemas
const form = useFormValidation<QuizFormData>(initialData, rules);
```

### Interface Exports
Import types for proper typing:

```tsx
import type { 
  TableColumn, 
  SidebarItem, 
  MultiSelectOption,
  ValidationRule 
} from './components/ui';
```

## Best Practices

### Accessibility
- All components include proper ARIA labels
- Keyboard navigation support
- Screen reader compatibility
- Focus management

### Performance
- Components are optimized with React.memo where appropriate
- Lazy loading for heavy components
- Efficient re-rendering with proper dependency arrays

### Consistency
- Consistent spacing using Tailwind's spacing scale
- Unified color palette across all components
- Standardized animation durations and easings

## Examples and Demos

Check the individual component files for more detailed examples and advanced usage patterns. Each component includes comprehensive JSDoc comments and inline examples.

For live examples, see the Storybook documentation (if available) or the demo pages in the application.

## Contributing

When adding new components:

1. Follow the existing TypeScript patterns
2. Include proper documentation and examples
3. Add exports to the main `index.ts` file
4. Ensure dark theme compatibility
5. Test with both user roles (student/recruiter)
6. Follow accessibility guidelines

## Support

For questions or issues with these components, please refer to the main project documentation or create an issue in the project repository.
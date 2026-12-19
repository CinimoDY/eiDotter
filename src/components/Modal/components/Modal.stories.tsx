import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Modal } from './Modal';
import { Button } from '../../Button/components/Button';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-modal',
  title: 'Presentation/Modal',
  component: Modal,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    projectMeta: componentRegistry['Modal'],
  },
  tags: ['autodocs'],
  argTypes: {
    isOpen: {
      control: 'boolean',
      description: 'Whether the modal is open',
    },
    title: {
      control: 'text',
      description: 'Modal title (required for accessibility)',
    },
    onClose: { action: 'close' },
    onOpenChange: { action: 'openChange' },
  },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof Modal>;

// Interactive wrapper for stories
const ModalDemo = ({
  title,
  children,
  footer,
}: {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={title}
        footer={footer}
      >
        {children}
      </Modal>
    </>
  );
};

export const Default: Story = {
  render: () => (
    <ModalDemo title="Modal Title">
      <p>This is the modal body content. You can put any content here.</p>
    </ModalDemo>
  ),
};

export const WithFooter: Story = {
  render: () => (
    <ModalDemo
      title="Confirm Action"
      footer={
        <>
          <Button variant="ghost">Cancel</Button>
          <Button variant="primary">Confirm</Button>
        </>
      }
    >
      <p>Are you sure you want to proceed with this action?</p>
    </ModalDemo>
  ),
};

export const LongContent: Story = {
  render: () => (
    <ModalDemo
      title="Terms and Conditions"
      footer={
        <>
          <Button variant="ghost">Decline</Button>
          <Button variant="primary">Accept</Button>
        </>
      }
    >
      <div>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
        <p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
        <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
        <p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
        <p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
      </div>
    </ModalDemo>
  ),
};

/** A ~40-character title wraps onto a second strip line instead of being cut off. */
export const LongTitle: Story = {
  render: () => (
    <ModalDemo title="Delete all archived project timeline items">
      <p>The full title stays readable: Modal titles wrap in the strip.</p>
    </ModalDemo>
  ),
};

export const DeleteConfirmation: Story = {
  render: () => (
    <ModalDemo
      title="Delete Item"
      footer={
        <>
          <Button variant="ghost">Cancel</Button>
          <Button variant="primary">Delete</Button>
        </>
      }
    >
      <p>Are you sure you want to delete this item? This action cannot be undone.</p>
    </ModalDemo>
  ),
};

export const AllButtonVariants: Story = {
  render: () => (
    <ModalDemo
      title="Button Variants"
      footer={
        <>
          <Button variant="link">Link</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="primary">Confirm</Button>
        </>
      }
    >
      <p>All four Button variants in the Modal footer.</p>
    </ModalDemo>
  ),
};

export const ThemePropagation: Story = {
  render: () => (
    <div data-theme="cga-mode4-p1" style={{ padding: '2rem', background: 'var(--color-semantic-background-primary)' }}>
      <p style={{ color: 'var(--color-semantic-text-primary)', marginBottom: '1rem' }}>
        This section uses <code>cga-mode4-p1</code> theme. The Modal portal
        should inherit these theme tokens.
      </p>
      <ModalDemo
        title="Theme Propagation Test"
        footer={
          <>
            <Button variant="ghost">Cancel</Button>
            <Button variant="primary">Confirm</Button>
          </>
        }
      >
        <p>This modal content should use cga-mode4-p1 theme colors, not the page default.</p>
      </ModalDemo>
    </div>
  ),
};

export const FormModal: Story = {
  render: () => (
    <ModalDemo
      title="Create New Project"
      footer={
        <>
          <Button variant="ghost">Cancel</Button>
          <Button variant="primary">Create</Button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <label style={{ color: 'var(--color-cga-light-gray)' }}>
          Project Name
          <input
            type="text"
            placeholder="Enter project name"
            style={{
              display: 'block',
              width: '100%',
              marginTop: '4px',
              padding: '8px',
              background: 'var(--color-cga-black)',
              border: '1px solid var(--color-cga-dark-gray)',
              color: 'var(--color-cga-light-gray)',
              fontFamily: 'inherit',
            }}
          />
        </label>
        <label style={{ color: 'var(--color-cga-light-gray)' }}>
          Description
          <textarea
            placeholder="Enter description"
            rows={3}
            style={{
              display: 'block',
              width: '100%',
              marginTop: '4px',
              padding: '8px',
              background: 'var(--color-cga-black)',
              border: '1px solid var(--color-cga-dark-gray)',
              color: 'var(--color-cga-light-gray)',
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />
        </label>
      </div>
    </ModalDemo>
  ),
};

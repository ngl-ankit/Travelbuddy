import { APP_BASE_PATH } from '@/constants';
import { StackClientApp } from '@stackframe/react';
import { useNavigate } from 'react-router-dom';
import { config } from './config';
import { joinPaths } from './utils';

// Get the actual domain the app is running on
const getBaseUrl = () => {
  if (typeof window === 'undefined') return '';
  return window.location.origin;
};

const baseUrl = getBaseUrl();

// Create Stack App with validation disabled
export const stackClientApp = new StackClientApp({
  projectId: config.projectId || '',
  publishableClientKey: config.publishableClientKey || '',
  tokenStore: 'cookie',
  redirectMethod: {
    useNavigate
  },
  // Use relative URLs to avoid validation issues
  urls: {
    handler: `${joinPaths(APP_BASE_PATH, config.handlerUrl)}`,
    home: `${joinPaths(APP_BASE_PATH, '/')}`,
    afterSignIn: `${joinPaths(APP_BASE_PATH, config.handlerUrl, 'redirect')}`,
    afterSignUp: `${joinPaths(APP_BASE_PATH, config.handlerUrl, 'redirect')}`
  }
})


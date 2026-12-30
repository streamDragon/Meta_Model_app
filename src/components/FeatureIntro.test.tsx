// @vitest-environment jsdom
import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import { act,cleanup,fireEvent,render,screen } from '@testing-library/react';
import { FeatureIntro } from './FeatureIntro';
import { INTRO_FILMS } from '../data/introFilms';
import { FEATURES } from '../registry';
beforeEach(()=>{localStorage.clear();vi.useFakeTimers()});
afterEach(()=>{cleanup();vi.useRealTimers()});
describe('intro films',()=>{
 it('covers every registered screen with its own three beats',()=>{
  expect(Object.keys(INTRO_FILMS).sort()).toEqual(FEATURES.map(f=>f.id).sort());
  for(const s of Object.values(INTRO_FILMS)) expect(s.beats.every(b=>b.headline&&b.caption)).toBe(true);
 });
 it('plays, advances, skips and replays without replacing the feature',()=>{
  render(<FeatureIntro featureId="levers-lab"/>);
  expect(screen.getByText('הפחד ממלא את התמונה')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'השהה פתיח'}));
  act(()=>vi.advanceTimersByTime(6000));
  expect(screen.getByText('הפחד ממלא את התמונה')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'נגן פתיח'}));
  act(()=>vi.advanceTimersByTime(4000));
  expect(screen.getByText('מילה אחת מדייקת אירוע')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'להמשיך לתוכן ←'}));
  expect(localStorage.getItem('meta-intro-v1:levers-lab')).toBe('1');
  fireEvent.click(screen.getByRole('button',{name:/פתיח קצר: איך זה עובד/}));
  expect(screen.getByText('הפחד ממלא את התמונה')).toBeTruthy();
 });
});

'use client';

import React from 'react';
import FxButton from '@/theme/components/dsm/FxButton';
import FxCallout from '@/theme/components/dsm/FxCallout';
import s from './support.module.scss';

type Answer = 'none' | 'yes' | 'no';

/**
 * "Was this helpful?" Interface only: the answer is kept in this component and
 * is not sent or stored anywhere. Recording votes is a separate future change.
 * Focus moves to the thank-you message after an answer, and back to the
 * question when the reader changes it, so keyboard users are not dropped.
 */
export default function HelpfulWidget() {
  const [answer, setAnswer] = React.useState<Answer>('none');
  const thanksRef = React.useRef<HTMLDivElement>(null);
  const questionRef = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(false);

  React.useEffect(() => {
    if (!moved.current) return;
    if (answer === 'none') questionRef.current?.querySelector('button')?.focus();
    else thanksRef.current?.focus();
  }, [answer]);

  const choose = (next: Answer) => {
    moved.current = true;
    setAnswer(next);
  };

  return (
    <section className={s.fb} aria-labelledby='support-fb-h'>
      <h2 id='support-fb-h'>Was This Helpful?</h2>
      {answer === 'none' && (
        <div className={s.fbBtns} ref={questionRef}>
          <FxButton variant='outline' onClick={() => choose('yes')} style={{ minHeight: 44 }}>
            Yes
          </FxButton>
          <FxButton variant='outline' onClick={() => choose('no')} style={{ minHeight: 44 }}>
            No
          </FxButton>
        </div>
      )}
      <div role='status' aria-live='polite' ref={thanksRef} tabIndex={-1}>
        {answer === 'yes' && (
          <FxCallout tone='success' title='Thanks for Letting Us Know'>
            We&apos;re glad this helped.
          </FxCallout>
        )}
        {answer === 'no' && (
          <FxCallout tone='info' title='Thanks for Letting Us Know'>
            Sorry this didn&apos;t solve it. You can email us using the section below.
          </FxCallout>
        )}
      </div>
      {answer !== 'none' && (
        <div className={s.fbBtns}>
          <FxButton variant='quiet' onClick={() => choose('none')} style={{ minHeight: 44 }}>
            Change my answer
          </FxButton>
        </div>
      )}
    </section>
  );
}

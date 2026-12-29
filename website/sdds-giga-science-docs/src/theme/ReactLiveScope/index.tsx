import React from 'react';
import * as Icons from '@salutejs/plasma-icons';
import * as Tokens from '@sddsjs/sdds_giga_science';
import * as Package from '@salutejs/sdds-giga-science/styled-components';
import * as AiPackage from '@salutejs/sdds-giga-science/ai';
import { Filler } from '@salutejs/plasma-docs-ui';
import styled from 'styled-components';
import { useForm, Controller } from 'react-hook-form';

// Add react-live imports you need here
const ReactLiveScope = {
    React,
    Filler,
    styled,
    useForm,
    Controller,
    ...Icons,
    ...Tokens,
    ...Package,
    ...AiPackage,
    ...React,
};

export default ReactLiveScope;

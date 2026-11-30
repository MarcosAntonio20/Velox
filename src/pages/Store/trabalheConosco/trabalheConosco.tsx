import { ChevronDown } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Button } from '../../../components/Ui/Button/Button';
import { SectionCard } from '../../../components/Ui/SectionCard/SectionCard';
import { useAuth } from '../../../context/AuthContext';
import { StoreLayout } from '../../../layouts/StoreLayout/StoreLayout';
import { STORAGE_PREFIX, generateNextId, readStorage, writeStorage } from '../../../services/storage';
import type { IsoDateString, User } from '../../../types';
import { EMAIL_PATTERN } from '../../../utils/forms';
import { classNames } from '../../../utils/helpers';
import './trabalheConosco.css';

/* ==========================================================================
   Tipos locais
   (o index.ts ainda não tem uma entidade de candidatura; ao criar o back-end,
   mover JobApplication para src/types e a gravação para um service.)
   ========================================================================== */

interface ApplicationFormValues {
  name: string;
  email: string;
  area: string;
  message: string;
}

type ApplicationFieldName = 'name' | 'email' | 'area' | 'resume';
type ApplicationFieldErrors = Partial<Record<ApplicationFieldName, string>>;

/** Tabela futura: job_applications. O arquivo em si não é guardado, apenas seus metadados. */
interface JobApplication {
  id: number;
  name: string;
  email: string;
  area: string;
  message: string;
  resumeFileName: string;
  resumeFileSize: number;
  createdAt: IsoDateString;
}

type JobApplicationInput = Omit<JobApplication, 'id' | 'createdAt'>;

/* ==========================================================================
   Constantes
   ========================================================================== */

const AREAS: string[] = ['Tecnologia', 'Marketing', 'Atendimento', 'Logística', 'Design', 'Vendas'];

const APPLICATIONS_STORAGE_KEY = `${STORAGE_PREFIX}jobApplications`;
const ACCEPTED_EXTENSIONS: string[] = ['.pdf', '.doc', '.docx'];
const MAX_RESUME_SIZE_IN_BYTES = 5 * 1024 * 1024;
const SUBMIT_DELAY_IN_MS = 700;

/* ==========================================================================
   Funções auxiliares
   ========================================================================== */

function buildInitialValues(user: User | null): ApplicationFormValues {
  return {
    name: user ? user.name : '',
    email: user ? user.email : '',
    area: '',
    message: '',
  };
}

function validateApplication(
  values: ApplicationFormValues,
  resume: File | null,
): ApplicationFieldErrors {
  const errors: ApplicationFieldErrors = {};

  if (values.name.trim().split(/\s+/).filter(Boolean).length < 2) {
    errors.name = 'Informe o seu nome completo.';
  }

  if (!values.email.trim()) {
    errors.email = 'Informe o seu e-mail.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Informe um e-mail válido.';
  }

  if (!values.area) {
    errors.area = 'Selecione uma área de interesse.';
  }

  if (!resume) {
    errors.resume = 'Anexe o seu currículo (PDF ou DOC).';
  } else if (!ACCEPTED_EXTENSIONS.some((extension) => resume.name.toLowerCase().endsWith(extension))) {
    errors.resume = 'O currículo deve ser um arquivo PDF ou DOC.';
  } else if (resume.size > MAX_RESUME_SIZE_IN_BYTES) {
    errors.resume = 'O currículo deve ter no máximo 5 MB.';
  }

  return errors;
}

/** Simula o envio ao back-end: grava a candidatura no localStorage após uma pequena espera. */
function submitApplication(input: JobApplicationInput): Promise<JobApplication> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      try {
        const applications = readStorage<JobApplication[]>(APPLICATIONS_STORAGE_KEY, () => []);
        const application: JobApplication = {
          ...input,
          id: generateNextId(applications),
          createdAt: new Date().toISOString(),
        };

        writeStorage(APPLICATIONS_STORAGE_KEY, [...applications, application]);
        resolve(application);
      } catch (error) {
        reject(error);
      }
    }, SUBMIT_DELAY_IN_MS);
  });
}

/* ==========================================================================
   Página
   ========================================================================== */

export function TrabalheConosco() {
  const { user } = useAuth();

  const [values, setValues] = useState<ApplicationFormValues>(() => buildInitialValues(user));
  const [resume, setResume] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ApplicationFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fileInputKey, setFileInputKey] = useState<number>(0);

  // Pré-preenche nome e e-mail quando o usuário logado termina de carregar.
  useEffect(() => {
    if (!user) {
      return;
    }

    setValues((previous) => ({
      ...previous,
      name: previous.name || user.name,
      email: previous.email || user.email,
    }));
  }, [user]);

  const clearFeedback = (field?: ApplicationFieldName): void => {
    if (field) {
      setFieldErrors((previous) => ({ ...previous, [field]: undefined }));
    }

    setFormError(null);
    setSuccessMessage(null);
  };

  const handleValueChange =
    (field: keyof ApplicationFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void => {
      const { value } = event.target;

      setValues((previous) => ({ ...previous, [field]: value }));
      clearFeedback(field === 'message' ? undefined : field);
    };

  const handleSelectArea = (area: string): void => {
    setValues((previous) => ({ ...previous, area }));
    clearFeedback('area');
  };

  const handleResumeChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setResume(event.target.files && event.target.files.length > 0 ? event.target.files[0] : null);
    clearFeedback('resume');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const errors = validateApplication(values, resume);
    setFieldErrors(errors);
    setFormError(null);
    setSuccessMessage(null);

    if (Object.keys(errors).length > 0 || !resume) {
      return;
    }

    const submittedArea = values.area;
    setIsSubmitting(true);

    try {
      await submitApplication({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        area: submittedArea,
        message: values.message.trim(),
        resumeFileName: resume.name,
        resumeFileSize: resume.size,
      });

      setSuccessMessage(
        `Candidatura enviada para a área de ${submittedArea}! Recebemos o seu currículo e entraremos em contato em breve.`,
      );
      setValues(buildInitialValues(user));
      setResume(null);
      setFileInputKey((previous) => previous + 1);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar a candidatura. Tente novamente.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClassName = (field: ApplicationFieldName, extra?: string): string =>
    classNames('trabalhe-conosco__input', extra, fieldErrors[field] && 'trabalhe-conosco__input--invalid');

  const describedBy = (field: ApplicationFieldName): string | undefined =>
    fieldErrors[field] ? `trabalhe-conosco-${field}-error` : undefined;

  const renderError = (field: ApplicationFieldName) =>
    fieldErrors[field] ? (
      <p className="trabalhe-conosco__error" id={`trabalhe-conosco-${field}-error`}>
        {fieldErrors[field]}
      </p>
    ) : null;

  return (
    <StoreLayout>
      <div className="trabalhe-conosco">
        {/* ------------------------------------------------------------------
            Banner
            ------------------------------------------------------------------ */}
        <section className="trabalhe-conosco__hero">
          <span className="trabalhe-conosco__hero-triangle" aria-hidden="true" />
          <span className="trabalhe-conosco__hero-stripe" aria-hidden="true" />

          <div className="trabalhe-conosco__hero-text">
            <h1 className="trabalhe-conosco__hero-title">Trabalhe Conosco</h1>
            <p className="trabalhe-conosco__hero-subtitle">Venha fazer parte do time VELOX</p>
          </div>
        </section>

        <div className="trabalhe-conosco__content">
          {/* ----------------------------------------------------------------
              Áreas (grid 3x2)
              ---------------------------------------------------------------- */}
          <section className="trabalhe-conosco__opportunities">
            <h2 className="trabalhe-conosco__section-title">Oportunidades na VELOX</h2>
            <p className="trabalhe-conosco__text">
              Estamos sempre em busca de pessoas apaixonadas por tecnologia e games. Conheça nossas
              áreas e envie sua candidatura.
            </p>

            <ul className="trabalhe-conosco__areas">
              {AREAS.map((area) => {
                const isSelected = values.area === area;

                return (
                  <li key={area} className="trabalhe-conosco__areas-item">
                    <SectionCard
                      className={classNames(
                        'trabalhe-conosco__area',
                        isSelected && 'trabalhe-conosco__area--selected',
                      )}
                    >
                      <button
                        type="button"
                        className="trabalhe-conosco__area-button"
                        onClick={() => handleSelectArea(area)}
                        aria-pressed={isSelected}
                      >
                        <span className="trabalhe-conosco__area-icon" aria-hidden="true">
                          {area.charAt(0)}
                        </span>
                        <span className="trabalhe-conosco__area-name">{area}</span>
                      </button>
                    </SectionCard>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* ----------------------------------------------------------------
              Formulário
              ---------------------------------------------------------------- */}
          <SectionCard title="Envie sua candidatura">
            <form className="trabalhe-conosco__form" onSubmit={handleSubmit} noValidate>
              {successMessage ? (
                <div className="trabalhe-conosco__alert trabalhe-conosco__alert--success" role="status">
                  {successMessage}
                </div>
              ) : null}

              {formError ? (
                <div className="trabalhe-conosco__alert trabalhe-conosco__alert--danger" role="alert">
                  {formError}
                </div>
              ) : null}

              <div className="trabalhe-conosco__field">
                <label className="trabalhe-conosco__label" htmlFor="trabalhe-conosco-name">
                  Nome
                </label>
                <input
                  id="trabalhe-conosco-name"
                  className={inputClassName('name')}
                  type="text"
                  name="name"
                  value={values.name}
                  onChange={handleValueChange('name')}
                  placeholder="Nome completo"
                  autoComplete="name"
                  aria-invalid={fieldErrors.name ? true : undefined}
                  aria-describedby={describedBy('name')}
                />
                {renderError('name')}
              </div>

              <div className="trabalhe-conosco__field">
                <label className="trabalhe-conosco__label" htmlFor="trabalhe-conosco-email">
                  E-mail
                </label>
                <input
                  id="trabalhe-conosco-email"
                  className={inputClassName('email')}
                  type="email"
                  name="email"
                  value={values.email}
                  onChange={handleValueChange('email')}
                  placeholder="voce@email.com"
                  autoComplete="email"
                  aria-invalid={fieldErrors.email ? true : undefined}
                  aria-describedby={describedBy('email')}
                />
                {renderError('email')}
              </div>

              <div className="trabalhe-conosco__field">
                <label className="trabalhe-conosco__label" htmlFor="trabalhe-conosco-area">
                  Área de interesse
                </label>
                <div className="trabalhe-conosco__select">
                  <select
                    id="trabalhe-conosco-area"
                    className={inputClassName(
                      'area',
                      classNames(
                        'trabalhe-conosco__input--select',
                        !values.area && 'trabalhe-conosco__input--placeholder',
                      ),
                    )}
                    name="area"
                    value={values.area}
                    onChange={handleValueChange('area')}
                    aria-invalid={fieldErrors.area ? true : undefined}
                    aria-describedby={describedBy('area')}
                  >
                    <option value="">Selecione uma área</option>
                    {AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="trabalhe-conosco__select-icon" aria-hidden="true" />
                </div>
                {renderError('area')}
              </div>

              <div className="trabalhe-conosco__field">
                <label className="trabalhe-conosco__label" htmlFor="trabalhe-conosco-message">
                  Mensagem
                </label>
                <textarea
                  id="trabalhe-conosco-message"
                  className="trabalhe-conosco__input trabalhe-conosco__input--textarea"
                  name="message"
                  value={values.message}
                  onChange={handleValueChange('message')}
                  placeholder="Conte um pouco sobre você..."
                  rows={4}
                />
              </div>

              <div className="trabalhe-conosco__field">
                <label className="trabalhe-conosco__label" htmlFor="trabalhe-conosco-resume">
                  Currículo
                </label>
                <label
                  className={classNames(
                    'trabalhe-conosco__file',
                    fieldErrors.resume && 'trabalhe-conosco__file--invalid',
                  )}
                  htmlFor="trabalhe-conosco-resume"
                >
                  <input
                    key={fileInputKey}
                    id="trabalhe-conosco-resume"
                    className="trabalhe-conosco__file-input"
                    type="file"
                    name="resume"
                    accept={ACCEPTED_EXTENSIONS.join(',')}
                    onChange={handleResumeChange}
                    aria-invalid={fieldErrors.resume ? true : undefined}
                    aria-describedby={describedBy('resume')}
                  />
                  <span className="trabalhe-conosco__file-button">Escolher arquivo</span>
                  <span
                    className={classNames(
                      'trabalhe-conosco__file-name',
                      resume && 'trabalhe-conosco__file-name--selected',
                    )}
                  >
                    {resume ? resume.name : 'Nenhum arquivo (PDF ou DOC)'}
                  </span>
                </label>
                {renderError('resume')}
              </div>

              <Button type="submit" fullWidth disabled={isSubmitting}>
                {isSubmitting ? 'Enviando...' : 'Enviar candidatura'}
              </Button>
            </form>
          </SectionCard>
        </div>
      </div>
    </StoreLayout>
  );
}